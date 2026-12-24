import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { CurrentUser } from "@/server/auth/session";
import { TUTORS } from "@/lib/tutors";
import { db } from "@/server/db";
import { createLearner, removeLearners } from "../support/learner";

let user: CurrentUser;
let hearing: typeof import("@/server/services/hearing");
let face: typeof import("@/server/services/face");
let usage: typeof import("@/server/services/usage");
const calls: { url: string; headers: Record<string, string>; body: unknown }[] = [];
let answers: { status?: number; body: unknown }[];

beforeAll(async () => {
  Object.assign(process.env, { AZURE_SPEECH_KEY: "speech-key", AZURE_SPEECH_REGION: "westeurope", ANAM_API_KEY: "face-key" });
  vi.resetModules();
  hearing = await import("@/server/services/hearing");
  face = await import("@/server/services/face");
  usage = await import("@/server/services/usage");
});
beforeEach(async () => {
  user = await createLearner();
  calls.length = 0;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers as Record<string, string>, body: init.body });
    const { status = 200, body } = answers.shift()!;
    return Response.json(body, { status });
  });
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  for (const key of ["AZURE_SPEECH_KEY", "AZURE_SPEECH_REGION", "ANAM_API_KEY"]) delete process.env[key];
  await removeLearners();
});

const wav = () => new File([new Uint8Array(100)], "phrase.wav");
const settings = (i: number) => JSON.parse(Buffer.from(calls[i]!.headers["Pronunciation-Assessment"]!, "base64").toString());

describe("hearing", () => {
  it("recognises a phrase, then scores its words against it", async () => {
    answers = [
      { body: { RecognitionStatus: "Success", NBest: [{ Display: "I think so." }] } },
      { body: { RecognitionStatus: "Success", NBest: [{ Words: [{ Word: "i", AccuracyScore: 98 }, { Word: "think", PronunciationAssessment: { AccuracyScore: 38 }, Phonemes: [{ Phoneme: "th", AccuracyScore: 9 }, { Phoneme: "ih", AccuracyScore: 90 }] }] }] } },
    ];
    expect(await hearing.hear(user, wav())).toEqual({ text: "I think so.", words: [{ word: "i", score: 98, weakSounds: [] }, { word: "think", score: 38, weakSounds: ["th"] }] });
    expect(calls[0]!.headers["Pronunciation-Assessment"]).toBeUndefined();
    expect(settings(1)).toMatchObject({ ReferenceText: "I think so.", GradingSystem: "HundredMark" });
  });

  it("scores a practised word directly, and keeps the text when scoring fails", async () => {
    answers = [{ body: { RecognitionStatus: "Success", NBest: [{ Words: [{ Word: "ship", AccuracyScore: 91 }] }] } }];
    expect((await hearing.hear(user, wav(), { reference: "ship" })).words).toEqual([{ word: "ship", score: 91, weakSounds: [] }]);
    expect(settings(0).ReferenceText).toBe("ship");
    answers = [{ body: { RecognitionStatus: "Success", DisplayText: "Hello." } }, { status: 500, body: {} }];
    expect(await hearing.hear(user, wav())).toEqual({ text: "Hello.", words: null });
    answers = [{ body: { RecognitionStatus: "InitialSilenceTimeout" } }];
    expect(await hearing.hear(user, wav())).toEqual({ text: "", words: null });
  });
});

it("hears a question in Georgian without scoring it", async () => {
  answers = [{ body: { RecognitionStatus: "Success", DisplayText: "რას ნიშნავს ეს?" } }];
  expect(await hearing.hear(user, wav(), { georgian: true })).toEqual({ text: "რას ნიშნავს ეს?", words: null });
  expect(calls).toHaveLength(1);
  expect(calls[0]!.url).toContain("language=ka-GE");
});

describe("the video face", () => {
  const start = (owner: CurrentUser) => db.speakingSession.create({ data: { userId: owner.id, mode: "FREE", topic: "x", cefr: "A1" } });

  it("hands out a pass for the learner's own talk, with the foreign model off", async () => {
    const { id } = await start(user);
    const [emma, grace] = TUTORS;
    // The account has no such face yet, so the photo is uploaded once.
    answers = [{ body: { data: [{ id: "other", displayName: "LinguaPro Emma old" }] } }, { status: 201, body: { id: "emma-face" } }, { body: { sessionToken: "pass" } }, { body: { sessionToken: "pass" } }];
    expect(await face.openFace(user, id, emma)).toEqual({ token: "pass" });
    const upload = calls[1]!.body as FormData;
    expect(upload.get("displayName")).toBe("LinguaPro Emma");
    expect((upload.get("imageFile") as File).size).toBeGreaterThan(100_000);
    await face.openFace(user, id, emma);
    expect(calls.map((c) => new URL(c.url).pathname)).toEqual(["/v1/avatars", "/v1/avatars", "/v1/auth/session-token", "/v1/auth/session-token"]);
    // Another tutor's face is already there.
    answers = [{ body: { data: [{ id: "grace-face", displayName: "LinguaPro Grace" }] } }, { body: { sessionToken: "pass" } }];
    await face.openFace(user, id, grace);
    expect(JSON.parse(calls.at(-1)!.body as string).personaConfig).toMatchObject({ avatarId: "grace-face", voiceId: grace.voiceId });
    expect(JSON.parse(calls[2]!.body as string).personaConfig).toMatchObject({ avatarId: "emma-face", llmId: "CUSTOMER_CLIENT_V1", maxSessionLengthSeconds: 600 });
    await expect(face.openFace(await createLearner(), id)).rejects.toMatchObject({ status: 404 });
  });

  it("counts calls per day and gives one back when the service fails", async () => {
    const { id } = await start(user);
    answers = [{ status: 500, body: {} }];
    await expect(face.openFace(user, id)).rejects.toMatchObject({ status: 503 });
    expect((await usage.usageToday(user, "aiFace")).used).toBe(0);
    answers = [1, 2, 3].map(() => ({ body: { sessionToken: "pass" } }));
    for (let i = 0; i < 3; i++) await face.openFace(user, id);
    await expect(face.openFace(user, id)).rejects.toMatchObject({ status: 402 });
  });
});
