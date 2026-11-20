/**
 * 角度运算。纯函数，node 可单测。
 *
 * 远端朝向在两帧快照之间取新帧会让角色瞬间跳转；按最短弧插值才是连续的转身。
 * 这些都只影响表现，不改服务端权威 facing / 移动方向。
 */

const TAU = Math.PI * 2

/** 把任意角度折进 [-π, π)。坏输入退成 0 */
export function normalizeAngle(a: number): number {
  if (!Number.isFinite(a)) return 0
  const n = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI
  // -0 会让断言与比较出现两种零，统一成 0
  return n === 0 ? 0 : n
}

/** from → to 的最短有向弧，落在 [-π, π) */
export function angleDelta(from: number, to: number): number {
  return normalizeAngle(to - from)
}

/**
 * 两角之间按 t 做最短弧插值。
 * t 钳在 0..1；任一端非有限时退成另一端（不把 NaN 写进朝向）。
 */
export function angleLerp(from: number, to: number, t: number): number {
  const f = Number.isFinite(from) ? from : NaN
  const g = Number.isFinite(to) ? to : NaN
  if (!Number.isFinite(f)) return Number.isFinite(g) ? normalizeAngle(g) : 0
  if (!Number.isFinite(g)) return normalizeAngle(f)
  const k = Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0
  return normalizeAngle(f + angleDelta(f, g) * k)
}

/**
 * 按最大角速度朝目标转。用于本地玩家的转向平滑：快照里的 facing 每 tick
 * 到一次，直接拿来画会跳；有上限的逼近才像人在转身。
 */
export function angleApproach(current: number, target: number, maxStep: number): number {
  // normalizeAngle 把非有限输入折成 0，坏输入不会 propagate
  const cur = normalizeAngle(current)
  const tgt = normalizeAngle(target)
  const step = Number.isFinite(maxStep) && maxStep > 0 ? maxStep : 0
  const d = angleDelta(cur, tgt)
  if (Math.abs(d) <= step) return tgt
  return normalizeAngle(cur + Math.sign(d) * step)
}
