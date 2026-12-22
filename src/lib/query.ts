import type { Cefr } from "@/generated/prisma/enums";
import { CEFR_ORDER } from "./labels";

/** Level filter shared by the library pages; "all" when the value is missing or unknown. */
export const levelFrom = (value: string | undefined): Cefr | undefined => CEFR_ORDER.find((c) => c === value);

export const levelLinks = (base: string, active: Cefr | undefined) => [
  { href: base, label: "ყველა დონე", active: !active },
  ...CEFR_ORDER.map((c) => ({ href: `${base}?level=${c}`, label: c, active: c === active })),
];
