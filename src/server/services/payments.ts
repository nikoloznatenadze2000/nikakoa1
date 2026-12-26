import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Payment, Prisma, Subscription } from "@/generated/prisma/client";
import { addMonths } from "@/lib/dates";
import { toTetri } from "@/lib/money";
import type { CurrentUser } from "../auth/session";
import { BankError, bankConfigured, chargeSavedCard, createOrder, deleteSavedCard, getReceipt, ORDER_MINUTES, type Receipt } from "../bog";
import { db } from "../db";
import { env } from "../env";
import { conflict, notFound, unavailable } from "../errors";
import { log } from "../log";
import { siteUrl } from "../site";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** The card is charged a day early, so a refused charge can be repeated before the plan runs out. */
const CHARGE_AHEAD = DAY;
const MAX_FAILED_CHARGES = 3;
/** A learner whose plan lapsed longer ago than this is not charged out of the blue. */
const MAX_OVERDUE = 7 * DAY;
/** After this long without an order from the bank, a renewal counts as failed. */
const RENEWAL_GIVE_UP = 2 * HOUR;
/** An order the bank still calls unpaid after this long will not be paid. */
const ORDER_GIVE_UP = 2 * DAY;

type Tx = Prisma.TransactionClient;
type PaymentInfo = Pick<Subscription, "tier" | "status" | "currentPeriodEnd" | "nextChargeAt">;

const callbackUrl = () => siteUrl("/api/payments/callback");
export const premiumPrice = () => toTetri(env().PREMIUM_PRICE_GEL);

const renews = (sub: PaymentInfo | null) => sub?.nextChargeAt != null;
const isUnlimited = (sub: PaymentInfo | null) => sub?.tier === "PREMIUM" && sub.status === "ACTIVE" && !sub.currentPeriodEnd;

// ───────────────────────── The learner's actions ─────────────────────────

/** Returns the address of the bank's page where the learner pays with Apple Pay or a card. */
export async function startCheckout(user: CurrentUser): Promise<{ url: string }> {
  if (!bankConfigured()) throw unavailable("ონლაინ გადახდა ჯერ არ არის ჩართული.");
  const open = await db.payment.findMany({ where: { userId: user.id, status: "PENDING" }, orderBy: { createdAt: "desc" } });
  for (const payment of open) await syncPayment(payment);

  const sub = await db.subscription.findUnique({ where: { userId: user.id } });
  if (renews(sub) || isUnlimited(sub)) throw conflict("პრემიუმი უკვე ჩართული გაქვს.");

  // Two tabs or a second tap lead to the same order, so nobody pays twice.
  const amount = premiumPrice();
  const reusable = await db.payment.findFirst({
    where: { userId: user.id, kind: "FIRST", status: "PENDING", amount, redirectUrl: { not: null }, createdAt: { gt: new Date(Date.now() - (ORDER_MINUTES - 3) * MINUTE) } },
    orderBy: { createdAt: "desc" },
  });
  if (reusable) return { url: reusable.redirectUrl! };

  const payment = await db.payment.create({ data: { id: randomUUID(), userId: user.id, kind: "FIRST", amount } });
  try {
    const order = await createOrder({ id: payment.id, tetri: amount, description: "LinguaPro პრემიუმი, 1 თვე", callbackUrl: callbackUrl(), returnUrl: siteUrl(`/premium/payment/${payment.id}`) });
    await db.payment.update({ where: { id: payment.id }, data: { orderId: order.orderId, redirectUrl: order.redirectUrl } });
    return { url: order.redirectUrl };
  } catch (error) {
    log.error("payment.checkout", error, { paymentId: payment.id });
    await db.payment.update({ where: { id: payment.id }, data: { status: "FAILED", failure: "order", settledAt: new Date() } });
    throw unavailable("ბანკთან დაკავშირება ვერ მოხერხდა. თანხა არ ჩამოგეჭრა, სცადე ცოტა ხანში.");
  }
}

/** Turns renewal off. What is already paid for stays until its last day. */
export async function cancelRenewal(userId: string) {
  const sub = await db.subscription.findUnique({ where: { userId } });
  if (!renews(sub)) throw conflict("ავტომატური განახლება უკვე გამორთულია.");
  await stopRenewal(db, userId);
  await forgetCards(userId);
}

export const listPayments = (userId: string) =>
  db.payment.findMany({ where: { userId, status: { not: "PENDING" } }, orderBy: { createdAt: "desc" }, take: 12 });

/** One of the learner's own payments, checked with the bank when it is still open. */
export async function paymentStatus(userId: string, id: string): Promise<Payment> {
  const payment = await db.payment.findFirst({ where: { id, userId } });
  if (!payment) throw notFound("გადახდა ვერ მოიძებნა");
  await syncPayment(payment);
  return db.payment.findUniqueOrThrow({ where: { id } });
}

// ───────────────────────── What the bank says ─────────────────────────

export const callbackInput = z.object({ body: z.object({ order_id: z.string().max(100), external_order_id: z.string().max(100).nullish() }) });

/** The callback is only a hint to look: anyone could send one, so the status always comes from the bank's receipt. */
export async function handleCallback({ body }: z.infer<typeof callbackInput>) {
  if (!bankConfigured()) return;
  const payment =
    (await db.payment.findUnique({ where: { orderId: body.order_id } })) ??
    // The bank opened an order but its answer to us was lost on the way.
    (body.external_order_id ? await db.payment.findFirst({ where: { id: body.external_order_id, orderId: null } }) : null);
  if (payment) await applyReceipt(payment, await getReceipt(body.order_id));
}

/** Failures here are temporary by nature: the callback, the next visit or the next sweep tries again. */
async function syncPayment(payment: Payment) {
  if (payment.status !== "PENDING" || !payment.orderId || !bankConfigured()) return;
  try {
    await applyReceipt(payment, await getReceipt(payment.orderId));
  } catch (error) {
    log.error("payment.sync", error, { paymentId: payment.id });
  }
}

async function applyReceipt(payment: Payment, receipt: Receipt) {
  const { request_amount, currency_code } = receipt.purchase_units;
  if (receipt.external_order_id !== payment.id || toTetri(request_amount) !== payment.amount || currency_code !== payment.currency) {
    log.error("payment.mismatch", "the bank's receipt is for another payment", { paymentId: payment.id, orderId: receipt.order_id });
    return;
  }
  const { key } = receipt.order_status;
  if (key === "completed" || key === "refunded_partially") await markPaid(payment, receipt);
  else if (key === "refunded") await markRefunded(payment);
  else if (key === "rejected") await markFailed(payment, receipt.payment_detail?.code ?? receipt.reject_reason ?? "rejected");
  else if (Date.now() - payment.createdAt.getTime() > ORDER_GIVE_UP) await markFailed(payment, "expired");
}

const lockSubscription = (tx: Tx, userId: string) => tx.$queryRaw`SELECT 1 FROM "Subscription" WHERE "userId" = ${userId} FOR UPDATE`;

async function markPaid(payment: Payment, receipt: Receipt) {
  const now = new Date();
  const orderId = receipt.order_id;
  const method = receipt.payment_detail?.transfer_method?.key ?? null;
  // Apple Pay reports a number of the device, which would mean nothing to the learner.
  const cardLabel = method === "apple_pay" ? null : (receipt.payment_detail?.payer_identifier?.slice(-4) ?? null);

  const replacedCard = await db.$transaction(async (tx) => {
    // The callback, the return page and the sweep may all arrive at once; one of them adds the month.
    const claimed = await tx.payment.updateMany({ where: { id: payment.id, status: { in: ["PENDING", "FAILED"] } }, data: { status: "PAID", orderId, method, cardLabel, failure: null, settledAt: now } });
    if (claimed.count === 0 || !payment.userId) return null;
    await tx.subscription.upsert({ where: { userId: payment.userId }, create: { userId: payment.userId }, update: {} });
    await lockSubscription(tx, payment.userId);
    const sub = await tx.subscription.findUniqueOrThrow({ where: { userId: payment.userId } });

    const from = sub.tier === "PREMIUM" && sub.currentPeriodEnd && sub.currentPeriodEnd > now ? sub.currentPeriodEnd : now;
    const end = isUnlimited(sub) ? null : addMonths(from, 1);
    await tx.payment.update({ where: { id: payment.id }, data: { periodEnd: end } });

    const first = payment.kind === "FIRST";
    // A learner may cancel while a renewal is on its way: the month counts, the renewal stays off.
    const goesOn = end !== null && (first || (renews(sub) && sub.providerRef === payment.parentOrderId));
    await tx.subscription.update({
      where: { id: sub.id },
      data: {
        tier: "PREMIUM",
        currentPeriodEnd: end,
        ...(first && { startedAt: now, provider: "bog", providerRef: orderId, cardLabel }),
        ...((first || goesOn) && { status: "ACTIVE" }),
        ...(goesOn && { nextChargeAt: new Date(end.getTime() - CHARGE_AHEAD), failedCharges: 0 }),
      },
    });
    return first ? sub.providerRef : null;
  });
  if (replacedCard && replacedCard !== orderId) await deleteSavedCard(replacedCard).catch((error) => log.error("payment.card-delete", error));
}

async function markFailed(payment: Payment, failure: string) {
  await db.$transaction(async (tx) => {
    const claimed = await tx.payment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: "FAILED", failure: failure.slice(0, 200), settledAt: new Date() } });
    if (claimed.count === 0 || payment.kind !== "RENEWAL" || !payment.userId) return;
    await lockSubscription(tx, payment.userId);
    const sub = await tx.subscription.findUnique({ where: { userId: payment.userId } });
    if (!sub || !renews(sub)) return;
    if (sub.failedCharges + 1 >= MAX_FAILED_CHARGES) await stopRenewal(tx, payment.userId);
    else await tx.subscription.update({ where: { id: sub.id }, data: { failedCharges: { increment: 1 }, nextChargeAt: new Date(Date.now() + DAY) } });
  });
}

/** The money went back, so the month it paid for ends now. */
async function markRefunded(payment: Payment) {
  await db.$transaction(async (tx) => {
    const claimed = await tx.payment.updateMany({ where: { id: payment.id, status: { not: "REFUNDED" } }, data: { status: "REFUNDED" } });
    if (claimed.count === 0 || !payment.userId || !payment.periodEnd) return;
    await lockSubscription(tx, payment.userId);
    const sub = await tx.subscription.findUnique({ where: { userId: payment.userId } });
    // A later payment or an administrator may have moved the end since; that part is not refunded.
    if (sub?.currentPeriodEnd?.getTime() !== payment.periodEnd.getTime()) return;
    await stopRenewal(tx, payment.userId);
    await tx.subscription.update({ where: { userId: payment.userId }, data: { currentPeriodEnd: new Date() } });
  });
}

const stopRenewal = (tx: Tx, userId: string) => tx.subscription.update({ where: { userId }, data: { status: "CANCELED", nextChargeAt: null, failedCharges: 0 } });

/** Deletes the saved cards that will not be charged again. The bank may be away; the sweep then repeats it. */
async function forgetCards(userId?: string) {
  const subs = await db.subscription.findMany({ where: { userId, nextChargeAt: null, providerRef: { not: null } }, take: 50 });
  for (const sub of subs) {
    try {
      await deleteSavedCard(sub.providerRef!);
      await db.subscription.updateMany({ where: { id: sub.id, providerRef: sub.providerRef, nextChargeAt: null }, data: { providerRef: null, cardLabel: null } });
    } catch (error) {
      log.error("payment.card-delete", error, { subscriptionId: sub.id });
    }
  }
}

// ───────────────────────── Every quarter of an hour ─────────────────────────

/** Charges due renewals, settles payments whose callback never came and deletes cards no longer needed. Safe to run twice at once. */
export async function sweepPayments(now = new Date()) {
  if (!bankConfigured()) return;
  for (const payment of await db.payment.findMany({ where: { status: "PENDING", orderId: { not: null } }, orderBy: { createdAt: "asc" }, take: 100 })) await syncPayment(payment);
  // The site stopped between asking the bank for an order and noting the answer.
  await db.payment.updateMany({ where: { kind: "FIRST", status: "PENDING", orderId: null, createdAt: { lt: new Date(Date.now() - HOUR) } }, data: { status: "FAILED", failure: "order", settledAt: now } });

  const due = await db.subscription.findMany({ where: { nextChargeAt: { lte: now }, user: { isActive: true, payments: { none: { status: "PENDING", kind: "RENEWAL" } } } }, orderBy: { nextChargeAt: "asc" }, take: 100 });
  for (const sub of due) await openRenewal(sub, now);
  for (const payment of await db.payment.findMany({ where: { kind: "RENEWAL", status: "PENDING", orderId: null }, orderBy: { createdAt: "asc" }, take: 100 })) await submitRenewal(payment);
  await forgetCards();
}

async function openRenewal(sub: Subscription, now: Date) {
  const lapsed = !sub.currentPeriodEnd || now.getTime() - sub.currentPeriodEnd.getTime() > MAX_OVERDUE;
  const first = sub.providerRef ? await db.payment.findUnique({ where: { orderId: sub.providerRef } }) : null;
  if (lapsed || !first) {
    await stopRenewal(db, sub.userId);
    return;
  }
  await db.$transaction(async (tx) => {
    // Moving the date claims the charge: a second sweep finds nothing due.
    const claimed = await tx.subscription.updateMany({ where: { id: sub.id, nextChargeAt: sub.nextChargeAt }, data: { nextChargeAt: new Date(now.getTime() + DAY) } });
    // The bank repeats the sum of the first order, so a new price never reaches an old subscriber.
    if (claimed.count) await tx.payment.create({ data: { id: randomUUID(), userId: sub.userId, kind: "RENEWAL", amount: first.amount, currency: first.currency, parentOrderId: sub.providerRef } });
  });
}

async function submitRenewal(payment: Payment) {
  try {
    // Repeating this is safe: the payment's id is the idempotency key.
    const orderId = await chargeSavedCard({ id: payment.id, parentOrderId: payment.parentOrderId!, callbackUrl: callbackUrl() });
    await syncPayment(await db.payment.update({ where: { id: payment.id }, data: { orderId } }));
  } catch (error) {
    log.error("payment.renewal", error, { paymentId: payment.id });
    const refused = error instanceof BankError && error.refused;
    if (refused || Date.now() - payment.createdAt.getTime() > RENEWAL_GIVE_UP) await markFailed(payment, refused ? "declined" : "no-answer");
  }
}
