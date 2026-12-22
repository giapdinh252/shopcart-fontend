export function authErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== "object" || error === null) return fallback;
  const value = error as { response?: { data?: { message?: unknown } } };
  const message = value.response?.data?.message;
  if (typeof message === "string" && message) return message;
  if (
    Array.isArray(message) &&
    message.length > 0 &&
    message.every((item) => typeof item === "string" && item.trim())
  )
    return message.join(", ");
  return fallback;
}
