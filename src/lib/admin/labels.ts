import { RESOURCES } from "./resources";

const ACTIONS: Record<string, string> = {
  create: "დაამატა", update: "შეცვალა", delete: "წაშალა", publish: "გამოაქვეყნა", unpublish: "დამალა", upload: "ატვირთა", reorder: "გადაალაგა", "reset-password": "პაროლი შეუცვალა",
};
const ENTITIES: Record<string, string> = { exercises: "სავარჯიშო", audio: "აუდიო", users: "მომხმარებელი" };

export const auditText = (action: string, entity: string, title: string | null) =>
  `${ACTIONS[action] ?? action}: ${ENTITIES[entity] ?? (entity in RESOURCES ? RESOURCES[entity as keyof typeof RESOURCES].one : entity)}${title ? ` „${title}“` : ""}`;

export const formatDateTime = (date: Date) => new Intl.DateTimeFormat("ka-GE", { timeZone: "Asia/Tbilisi", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
