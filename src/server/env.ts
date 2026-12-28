import { z } from "zod";

const optional = z.string().trim().optional().transform((v) => v || undefined);

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  // Render announces the public address itself, so nobody has to copy it there by hand.
  APP_URL: z.string().default(process.env.RENDER_EXTERNAL_URL || "http://localhost:3000"),
  TRUSTED_PROXIES: z.coerce.number().int().min(1).max(5).default(1),
  BREVO_API_KEY: optional,
  MAIL_FROM: optional,
  BREVO_API_URL: z.string().default("https://api.brevo.com/v3/smtp/email"),
  SENDER_GE_API_KEY: optional,
  SENDER_GE_API_URL: z.string().default("https://sender.ge/api/send.php"),
  ANTHROPIC_API_KEY: optional,
  ANTHROPIC_MODEL: optional,
  ANAM_API_KEY: optional,
  AZURE_SPEECH_KEY: optional,
  AZURE_SPEECH_REGION: optional,
  SPEECH_API_URL: optional,
  SPEECH_API_KEY: optional,
  SPEECH_TTS_MODEL: optional,
  SPEECH_STT_MODEL: optional,
  SPEECH_VOICE_US: optional,
  SPEECH_VOICE_GB: optional,
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  STORAGE_DIR: z.string().default("./storage/audio"),
  S3_BUCKET: optional,
  S3_REGION: optional,
  S3_ENDPOINT: optional,
  S3_ACCESS_KEY_ID: optional,
  S3_SECRET_ACCESS_KEY: optional,
  BOG_CLIENT_ID: optional,
  BOG_SECRET_KEY: optional,
  // Empty values fall back too: hosts often keep a variable without a value.
  BOG_API_URL: optional.transform((v) => v ?? "https://api.bog.ge/payments/v1"),
  BOG_AUTH_URL: optional.transform((v) => v ?? "https://oauth2.bog.ge/auth/realms/bog/protocol/openid-connect/token"),
  BOG_PAYMENT_METHODS: optional.transform((v) => (v ?? "card,apple_pay").split(",").map((m) => m.trim())).pipe(z.array(z.enum(["card", "apple_pay", "google_pay"])).min(1)),
  PREMIUM_PRICE_GEL: optional.transform((v) => Number(v ?? 19.9)).pipe(z.number().min(1).max(1000)),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Env = z.infer<typeof schema>;
let cached: Env | undefined;

/** Read lazily so that `next build` does not need runtime secrets. */
export function env(): Env {
  if (!cached) {
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(`Invalid environment: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
    }
    cached = parsed.data;
  }
  return cached;
}
