import type { Metadata } from "next";
import Link from "next/link";
import { FriendCard } from "@/components/friends/friend-card";
import { InviteLink } from "@/components/friends/invite-link";
import { PageHeader, Section } from "@/components/ui";
import { MAX_FRIENDS } from "@/lib/friends";
import { requireUser } from "@/server/auth/session";
import { env } from "@/server/env";
import { friendCode, listFriends } from "@/server/services/friends";

export const metadata: Metadata = { title: "მეგობრები" };

export default async function FriendsPage() {
  const user = await requireUser();
  const [code, friends] = await Promise.all([friendCode(user.id), listFriends(user)]);
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/league" className="text-primary underline-offset-4 hover:underline">რეიტინგი</Link>
        <div className="mt-3"><PageHeader title="მეგობრები">ორივეს XP ერთ მიზანს ემატება. ათვლა ყოველ ორშაბათს თავიდან იწყება.</PageHeader></div>
        <InviteLink url={`${env().APP_URL.replace(/\/$/, "")}/invite/${code}`} />
      </div>
      <Section title={`საერთო მიზნები: ${friends.length} / ${MAX_FRIENDS}`}>
        {friends.length === 0 ? <p className="card p-5 text-muted">ჯერ მეგობარი არ დაგიმატებია. გაუგზავნე ბმული და როცა დათანხმდება, აქ გამოჩნდება.</p> : <ul className="grid gap-4 md:grid-cols-2">{friends.map((f) => <FriendCard key={f.id} friend={f} />)}</ul>}
      </Section>
    </div>
  );
}
