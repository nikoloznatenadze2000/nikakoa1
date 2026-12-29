import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { addMonths } from "@/lib/dates";
import { effectiveTier } from "@/lib/plans";
import type { CurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { updateUser } from "@/server/services/admin/users";
import { cancelRenewal, handleCallback, paymentStatus, startCheckout, sweepPayments } from "@/server/services/payments";
import { startBankStub } from "../support/bank-stub";
import { createLearner, removeLearners } from "../support/learner";

let bank: Awaited<ReturnType<typeof startBankStub>>;
const DAY = 86_400_000;
const users: string[] = [];

beforeAll(async () => {
  bank = await startBankStub();
  Object.assign(process.env, { BOG_CLIENT_ID: "client", BOG_SECRET_KEY: "secret", BOG_API_URL: bank.url, BOG_AUTH_URL: `${bank.url}/token`, PREMIUM_PRICE_GEL: "19.90" });
});
beforeEach(() => void (bank.behaviour.renewal = "completed"));
afterAll(async () => {
  await db.payment.deleteMany({ where: { userId: { in: users } } });
  await removeLearners();
  await bank.close();
});

const learner = async () => {
  const user = await createLearner();
  users.push(user.id);
  return user;
};
const subOf = (user: CurrentUser) => db.subscription.findUniqueOrThrow({ where: { userId: user.id } });
const paymentsOf = (user: CurrentUser) => db.payment.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
const callback = (id: string) => handleCallback({ body: { order_id: id } });
const orderOf = (url: string) => new URL(url).searchParams.get("order_id")!;

/** A learner who has just paid for the first month. */
async function subscriber() {
  const user = await learner();
  const orderId = orderOf((await startCheckout(user)).url);
  bank.settle(orderId, "completed");
  await callback(orderId);
  return { user, orderId };
}
/** Moves the subscription's dates so that the next charge is due now. */
async function makeDue(user: CurrentUser, ago = 0) {
  await db.subscription.update({ where: { userId: user.id }, data: { nextChargeAt: new Date(Date.now() - 1000 - ago), currentPeriodEnd: new Date(Date.now() + DAY - ago) } });
  return subOf(user);
}
const near = (date: Date | null, expected: Date) => expect(Math.abs(date!.getTime() - expected.getTime())).toBeLessThan(60_000);

describe("first payment", () => {
  it("opens an order for Apple Pay and cards, saves the card, and gives a month once", async () => {
    const user = await learner();
    const { url } = await startCheckout(user);
    const order = bank.orders.get(orderOf(url))!;
    expect(order).toMatchObject({ amount: 19.9, saved: true, methods: ["card", "apple_pay"], callback: "http://localhost:3000/api/payments/callback" });
    // A second tap opens the same order.
    expect((await startCheckout(user)).url).toBe(url);

    bank.settle(order.id, "completed");
    await Promise.all([callback(order.id), callback(order.id), paymentStatus(user.id, order.external)]);
    const sub = await subOf(user);
    expect(effectiveTier(sub)).toBe("PREMIUM");
    expect(sub).toMatchObject({ provider: "bog", providerRef: order.id, status: "ACTIVE" });
    near(sub.currentPeriodEnd, addMonths(new Date(), 1));
    near(sub.nextChargeAt, new Date(sub.currentPeriodEnd!.getTime() - DAY));
    await expect(startCheckout(user)).rejects.toMatchObject({ status: 409 });
  });

  it("gives nothing for a forged callback, a refused card or another person's payment", async () => {
    const user = await learner();
    const orderId = orderOf((await startCheckout(user)).url);
    await callback(orderId);
    await callback("00000000-0000-4000-8000-000000000000");
    expect(effectiveTier(await subOf(user))).toBe("FREE");
    bank.settle(orderId, "rejected");
    await callback(orderId);
    expect((await paymentsOf(user))[0]).toMatchObject({ status: "FAILED", failure: "107" });
    expect(effectiveTier(await subOf(user))).toBe("FREE");
    await expect(paymentStatus((await learner()).id, bank.orders.get(orderId)!.external)).rejects.toMatchObject({ status: 404 });
  });

  it("ignores a receipt with another sum", async () => {
    const user = await learner();
    const orderId = orderOf((await startCheckout(user)).url);
    bank.settle(orderId, "completed");
    bank.orders.get(orderId)!.amount = 0.1;
    await callback(orderId);
    expect(effectiveTier(await subOf(user))).toBe("FREE");
  });

  it("is noticed by the sweep when the callback never came", async () => {
    const user = await learner();
    bank.settle(orderOf((await startCheckout(user)).url), "completed");
    await sweepPayments();
    expect(effectiveTier(await subOf(user))).toBe("PREMIUM");
  });
});

describe("renewal", () => {
  it("charges the saved card once and continues from the end of the paid month", async () => {
    const { user, orderId } = await subscriber();
    const before = await makeDue(user);
    await Promise.all([sweepPayments(), sweepPayments()]);
    await sweepPayments();
    const payments = await paymentsOf(user);
    expect(payments).toHaveLength(2);
    expect(payments[1]).toMatchObject({ kind: "RENEWAL", status: "PAID", amount: 1990, parentOrderId: orderId });
    const sub = await subOf(user);
    expect(sub.currentPeriodEnd).toEqual(addMonths(before.currentPeriodEnd!, 1));
    expect(sub.providerRef).toBe(orderId);
  });

  it("does not charge twice when the bank's answer is lost", async () => {
    const { user } = await subscriber();
    await makeDue(user);
    bank.behaviour.renewal = "lost-answer";
    await sweepPayments();
    expect((await paymentsOf(user))[1]).toMatchObject({ status: "PENDING", orderId: null });
    bank.behaviour.renewal = "completed";
    await sweepPayments();
    const id = (await paymentsOf(user))[1]!.id;
    expect((await paymentsOf(user))[1]!.status).toBe("PAID");
    expect([...bank.orders.values()].filter((o) => o.external === id)).toHaveLength(1);
  });

  it.each(["rejected", "expired-card"] as const)("stops after three refusals (%s) and deletes the card", async (kind) => {
    const { user, orderId } = await subscriber();
    bank.behaviour.renewal = kind;
    for (let attempt = 1; attempt <= 3; attempt++) {
      await makeDue(user);
      await sweepPayments();
      expect(await paymentsOf(user)).toHaveLength(attempt + 1);
    }
    const sub = await subOf(user);
    expect(sub).toMatchObject({ status: "CANCELED", nextChargeAt: null, providerRef: null });
    expect(effectiveTier(sub)).toBe("PREMIUM");
    expect(bank.deletedCards).toContain(orderId);
  });

  it("never charges after cancelling, after an administrator's change or long after the plan lapsed", async () => {
    const canceled = await subscriber();
    await cancelRenewal(canceled.user.id);
    expect(await subOf(canceled.user)).toMatchObject({ status: "CANCELED", nextChargeAt: null, providerRef: null });
    expect(effectiveTier(await subOf(canceled.user))).toBe("PREMIUM");
    expect(bank.deletedCards).toContain(canceled.orderId);

    const lapsed = await subscriber();
    await makeDue(lapsed.user, 30 * DAY);

    const changed = await subscriber();
    const admin = await createLearner({ role: "ADMIN" });
    await makeDue(changed.user);
    await updateUser(admin, changed.user.id, { premiumMonths: 3 });

    await sweepPayments();
    for (const { user } of [canceled, lapsed, changed]) expect(await paymentsOf(user)).toHaveLength(1);
    expect(bank.deletedCards).toEqual(expect.arrayContaining([lapsed.orderId, changed.orderId]));
  });
});

it("ends the paid month when the bank refunds it", async () => {
  const { user, orderId } = await subscriber();
  bank.settle(orderId, "refunded");
  await callback(orderId);
  expect((await paymentsOf(user))[0]!.status).toBe("REFUNDED");
  const sub = await subOf(user);
  expect(effectiveTier(sub, new Date(Date.now() + 1000))).toBe("FREE");
  expect(sub.nextChargeAt).toBeNull();
});
