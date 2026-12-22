export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** JSON client for our own API. Always throws an ApiError with a message that can be shown. */
export async function api<T = { ok: true }>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const isForm = options.body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? "POST",
      headers: options.body && !isForm ? { "content-type": "application/json" } : undefined,
      body: isForm ? (options.body as FormData) : options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError("OFFLINE", "კავშირი გაწყდა. შეამოწმე ინტერნეტი და სცადე თავიდან.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error?.code ?? "UNKNOWN", data?.error?.message ?? "რაღაც შეფერხდა. სცადე თავიდან.", data?.error?.fields);
  }
  return data as T;
}
