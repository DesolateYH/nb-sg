/**
 * 每只怪的眨眼 / 呼吸相位种子。纯函数。
 *
 * 旧写法在 drawMob 里算 `floor((t % 1) * 997)`：t 是秒，每帧都在变，
 * seed 每秒跳 997 次，blinkOpen 的 2.6~5.2 秒周期被打碎成高频抖动。
 * 正确的 seed 来自 ActorAnim 按实体 id 哈希得到的稳定相位。
 */
export function mobSeed(phase: number): number {
  if (!Number.isFinite(phase)) return 0
  return Math.floor(Math.abs(phase) * 997) % 997
}
