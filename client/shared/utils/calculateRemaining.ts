export function calculateRemaining(startedAt: string | null, durationSeconds: number | null): number {
  if (!startedAt || durationSeconds === null) return durationSeconds ?? 0;
  const startTime = new Date(startedAt).getTime();
  const now = Date.now();
  const elapsedSeconds = Math.floor((now - startTime) / 1000);
  const remaining = durationSeconds - elapsedSeconds;
  return remaining > 0 ? remaining : 0;
}
