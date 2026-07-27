export function getSupportedMimeType(type: 'video' | 'audio'): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const types = type === 'video'
    ? ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4']
    : ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4'];
  for (const t of types) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return '';
}
