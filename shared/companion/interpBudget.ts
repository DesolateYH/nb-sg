/**
 * 插值延迟折合几帧：复用 INTERP_DELAY_MS，坏帧率给 0 帧。
 */
import { INTERP_DELAY_MS } from '../constants'

export function interpBudget(fps: unknown) {
  if (typeof fps !== 'number' || !Number.isFinite(fps) || fps <= 0) return { delayMs: INTERP_DELAY_MS, frames: 0 }
  const frames = Math.round(INTERP_DELAY_MS / (1000 / fps))
  return { delayMs: INTERP_DELAY_MS, frames: Number.isFinite(frames) ? frames : 0 }
}
