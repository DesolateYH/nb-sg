/**
 * 死亡塌陷姿态。纯函数，node 可单测。
 *
 * 玩家过去是瞬间换成一张摊平的轮廓；怪那边虽有 tween，但终点值写死在调用处。
 * 这里把两端值收在一处，玩家 / 怪共用。DEATH_MS 是 demo 自创表现时长。
 */
export const DEATH_MS = 380

export interface DeathPose {
  squashY: number
  stretchX: number
  alpha: number
}

export function deathPose(elapsedMs: number, durationMs: number = DEATH_MS): DeathPose {
  const duration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : DEATH_MS
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0
  const k = Math.min(1, elapsed / duration)
  // Cubic.easeIn：先慢后快，和怪原来那条 tween 的手感一致
  const e = k * k * k
  return {
    squashY: 1 - 0.7 * e,
    stretchX: 1 + 0.15 * e,
    alpha: 1 - e,
  }
}
