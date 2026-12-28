/**
 * Saaras and Dictate hear pure silence, for example from a muted microphone, as "हाँ" (yes). They handle room noise well, and
 * understands speech as quiet as 0.003, so only clips below this are stopped.
 */
const SILENT = 0.001;

/** True if no tenth of a second is louder than the limit. Loudness is from 0 to 1. */
export function isSilent(samples: Float32Array, sampleRate: number): boolean {
  const size = Math.max(1, Math.round(sampleRate / 10));
  for (let start = 0; start < samples.length; start += size) {
    const part = samples.subarray(start, start + size);
    if (Math.sqrt(part.reduce((sum, value) => sum + value * value, 0) / part.length) > SILENT) return false;
  }
  return true;
}

/** Checks a recorded clip in the browser. If it can't be read, it counts as sound, so a child is never blocked. */
export async function silentClip(clip: Blob): Promise<boolean> {
  try {
    const sound = await new OfflineAudioContext(1, 1, 16_000).decodeAudioData(await clip.arrayBuffer());
    return isSilent(sound.getChannelData(0), sound.sampleRate);
  } catch {
    return false;
  }
}
