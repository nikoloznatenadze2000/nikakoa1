export const MAX_FRIENDS = 20;

/** XP that two friends can aim for together in one week. */
export const SHARED_GOALS = [250, 500, 1000, 1500] as const;

const CODE = /^[A-Za-z0-9_-]{11}$/;

/** An invitation code from an address, or nothing when it cannot be one. */
export const inviteFrom = (value: unknown) => (typeof value === "string" && CODE.test(value) ? value : undefined);
