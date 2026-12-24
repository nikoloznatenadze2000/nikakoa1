import { route } from "@/server/http";
import { finishMock, mockFinishInput, mockStartInput, startMock } from "@/server/services/exam";

export const POST = route({ access: "user", body: mockStartInput, limit: { max: 20, seconds: 60 } }, async ({ user, body }) => startMock(user.id, body.paper));
export const PATCH = route({ access: "user", body: mockFinishInput, limit: { max: 20, seconds: 60 } }, async ({ user, body }) => finishMock(user.id, body));
