import { badRequest } from "@/server/errors";
import { route } from "@/server/http";
import { uploadAudio } from "@/server/services/admin/audio";

export const POST = route({ access: "admin", limit: { max: 60, seconds: 60 } }, async ({ req, user }) => {
  const form = await req.formData().catch(() => {
    throw badRequest("ფაილი ვერ წავიკითხე. სცადე თავიდან.");
  });
  return uploadAudio(user, form);
});
