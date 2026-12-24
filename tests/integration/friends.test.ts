import { afterAll, describe, expect, it } from "vitest";
import { addDays, localDay, weekStart } from "@/lib/dates";
import { db } from "@/server/db";
import { addFriend, friendCode, inviter, listFriends, removeFriend, resetFriendCode, setSharedGoal } from "@/server/services/friends";
import { createLearner, removeLearners } from "../support/learner";

afterAll(removeLearners);

describe("friends", () => {
  it("joins two learners once through the link, whoever opens it", async () => {
    const [me, friend] = [await createLearner(), await createLearner()];
    const code = await friendCode(me.id);
    expect(await friendCode(me.id)).toBe(code);
    expect(await inviter(code)).toEqual({ userId: me.id, displayName: "ტესტი" });
    await Promise.all([addFriend(friend.id, code), addFriend(friend.id, code)]);
    await addFriend(me.id, await friendCode(friend.id));
    expect(await listFriends(me)).toHaveLength(1);
    expect(await listFriends(friend)).toHaveLength(1);
    await expect(addFriend(me.id, code)).rejects.toMatchObject({ status: 409 });
  });

  it("adds up this week's XP of both and nothing older", async () => {
    const [me, friend] = [await createLearner(), await createLearner()];
    await addFriend(friend.id, await friendCode(me.id));
    const monday = weekStart(localDay(me.profile.timezone));
    await db.dailyGoal.createMany({
      data: [
        { userId: me.id, day: monday, goalXp: 50, xp: 120 },
        { userId: me.id, day: addDays(monday, -1), goalXp: 50, xp: 999 },
        { userId: friend.id, day: monday, goalXp: 50, xp: 80 },
      ],
    });
    expect(await listFriends(me)).toMatchObject([{ mine: 120, theirs: 80, together: 200, weeklyXp: 500 }]);
    expect(await listFriends(friend)).toMatchObject([{ mine: 80, theirs: 120, together: 200 }]);
  });

  it("lets only the two change the goal or end the friendship", async () => {
    const [me, friend, stranger] = [await createLearner(), await createLearner(), await createLearner()];
    await addFriend(friend.id, await friendCode(me.id));
    const { id } = (await listFriends(me))[0]!;
    await expect(setSharedGoal(stranger.id, id, 250)).rejects.toMatchObject({ status: 404 });
    await expect(removeFriend(stranger.id, id)).rejects.toMatchObject({ status: 404 });
    await setSharedGoal(friend.id, id, 1000);
    expect((await listFriends(me))[0]!.weeklyXp).toBe(1000);
    await removeFriend(friend.id, id);
    expect(await listFriends(me)).toEqual([]);
  });

  it("stops an old, wrong or blocked learner's link", async () => {
    const [me, friend] = [await createLearner(), await createLearner()];
    const old = await friendCode(me.id);
    await resetFriendCode(me.id);
    for (const code of [old, "", "nonsense"]) await expect(addFriend(friend.id, code)).rejects.toMatchObject({ status: 404 });
    const code = await friendCode(me.id);
    await db.user.update({ where: { id: me.id }, data: { isActive: false } });
    await expect(addFriend(friend.id, code)).rejects.toMatchObject({ status: 404 });
  });
});
