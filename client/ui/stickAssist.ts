/**
 * 虚拟摇杆的八向吸附辅助。**纯函数**，不碰 Phaser / DOM。
 *
 * 为什么：手机上拇指推摇杆很难精确停在某个方向，俯视角下走位常常歪几度。
 * 吸附到八向让「想往北走」真的往正北 —— 这是可关的辅助，阈值给 0 就不吸附。
 * 实现放在纯数据层，Touch 层从 stickVector 拿到单位向量后调用它。
 *
 * demo 自创：八向与阈值规则都不是官方机制。
 */
const STEP = Math.PI / 4
/** 八向精确单位向量，返回它们而不是 cos/sin —— 后者在轴上留 1e-17 的尾数 */
const AXES = [
  { ux: 1, uy: 0 },
  { ux: Math.SQRT1_2, uy: Math.SQRT1_2 },
  { ux: 0, uy: 1 },
  { ux: -Math.SQRT1_2, uy: Math.SQRT1_2 },
  { ux: -1, uy: 0 },
  { ux: -Math.SQRT1_2, uy: -Math.SQRT1_2 },
  { ux: 0, uy: -1 },
  { ux: Math.SQRT1_2, uy: -Math.SQRT1_2 },
]

/**
 * 把方向 (ux,uy) 吸附到最近的八向。偏差大于 maxAngle 时只归一化、不吸附。
 * 坏输入 / 零向量返回 (0,0)。maxAngle 夹在 [0, STEP]，给极大值也不会吞掉所有方向。
 */
export function stickSnapVector(
  ux: number, uy: number, maxAngle: number,
): { ux: number; uy: number } {
  if (!Number.isFinite(ux) || !Number.isFinite(uy) || !Number.isFinite(maxAngle)) {
    return { ux: 0, uy: 0 }
  }
  const len = Math.hypot(ux, uy)
  if (!Number.isFinite(len) || len <= 0) return { ux: 0, uy: 0 }
  const nx = ux / len
  const ny = uy / len
  const lim = Math.min(STEP, Math.max(0, maxAngle))
  if (lim === 0) return { ux: nx, uy: ny }
  const ang = Math.atan2(ny, nx)
  const k = Math.round(ang / STEP)
  const target = k * STEP
  let diff = Math.abs(ang - target)
  if (diff > Math.PI) diff = 2 * Math.PI - diff
  if (diff <= lim + 1e-9) {
    const a = AXES[((k % 8) + 8) % 8]
    return { ux: a.ux, uy: a.uy }
  }
  return { ux: nx, uy: ny }
}
