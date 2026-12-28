import { route } from "@/server/http";
import { addContact, contactInput } from "@/server/services/contact-codes";

export const POST = route({ access: "user", body: contactInput, limit: { max: 10, seconds: 3600 } }, async ({ user, body }) => addContact(user, body));
