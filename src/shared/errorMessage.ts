export function toErrorMessage(error: unknown, fallback = 'Request failed'): string {
  return error instanceof Error && error.message.trim() ? error.message : fallback
}
