import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { env } from "../env";
import { unavailable } from "../errors";
import { log } from "../log";

const DEFAULT_MODEL = "claude-opus-5-6";
const TIMEOUT_MS = 90_000;

let client: Anthropic | undefined;

export const aiEnabled = () => Boolean(env().ANTHROPIC_API_KEY);

interface Ask<S extends z.ZodType> {
  /** Used in logs only. */
  task: string;
  system: string;
  messages: Anthropic.Beta.BetaMessageParam[];
  schema: S;
  effort: "low" | "medium" | "high";
}

/** Calls Claude and returns a reply that matches `schema`, or throws an AppError the UI can show. */
export async function askClaude<S extends z.ZodType>({ task, system, messages, schema, effort }: Ask<S>): Promise<z.infer<S>> {
  if (!aiEnabled()) throw unavailable("AI რეპეტიტორი ჯერ არ არის ჩართული. ადმინისტრატორმა უნდა დაამატოს ANTHROPIC_API_KEY.");
  client ??= new Anthropic({ apiKey: env().ANTHROPIC_API_KEY, timeout: TIMEOUT_MS, maxRetries: 2 });
  const started = Date.now();
  try {
    const response = await client.beta.messages.parse({
      model: env().ANTHROPIC_MODEL ?? DEFAULT_MODEL,
      max_tokens: 16000,
      system,
      messages,
      cache_control: { type: "ephemeral" },
      output_config: { effort, format: betaZodOutputFormat(schema) },
      // If a safety classifier declines, the API retries on its default substitute model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    log.info("ai.call", { task, ms: Date.now() - started, stop: response.stop_reason, input: response.usage.input_tokens, output: response.usage.output_tokens });
    if (response.stop_reason === "end_turn" && response.parsed_output) return response.parsed_output;
    if (response.stop_reason === "refusal") throw unavailable("ამ თემაზე AI ვერ გიპასუხებს. სცადე სხვა თემა.");
    throw unavailable("AI-მ პასუხი ვერ დაასრულა. სცადე თავიდან.");
  } catch (error) {
    if (error instanceof Error && error.name === "AppError") throw error;
    log.error("ai.failed", error, { task, ms: Date.now() - started });
    if (error instanceof Anthropic.AuthenticationError) throw unavailable("AI სერვისის გასაღები არასწორია. შეატყობინე ადმინისტრატორს.");
    if (error instanceof Anthropic.RateLimitError) throw unavailable("AI სერვისი გადატვირთულია. სცადე ერთ წუთში.");
    throw unavailable("AI სერვისთან დაკავშირება ვერ მოხერხდა. სცადე თავიდან.");
  }
}

export const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
