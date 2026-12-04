/**
 * HUD「可捡」提示：是否有掉落物与玩家的欧氏距离不超过 range。
 *
 * 与 `drops.some((d) => Math.hypot(d.x - px, d.y - py) <= range)` 逐值一致。
 * 某一轴已超出 range 的掉落必然够不着，直接跳过开方（HUD 每帧都要问一次）。
 */
export function anyDropInRange(
  drops: readonly { x: number; y: number }[], px: number, py: number, range: number,
): boolean {
  for (const d of drops) {
    const dx = d.x - px
    const dy = d.y - py
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue
    if (Math.hypot(dx, dy) <= range) return true
  }
  return false
}
