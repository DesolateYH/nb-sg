import type { Pos } from '../../shared/moveGuard'

/**
 * 移动表现的纯数据函数（node 可单测，不碰 Phaser）。
 *
 * demo 自创：这些系数只决定「屏幕上看起来怎么动」，不改服务端的
 * 位置、碰撞、伤害等任何权威结算，也没有官方数值出处。
 */

/**
 * 朝向最短弧插值。facing 是弧度、会绕 ±π：直接线性插值会让角色
 * 从 179° 转到 -179° 时整整转一圈，画面上抽一下。
 * 先把两端各自折进 (-π, π] 再求差，跨接缝也走短边。
 *
 * 两端各自折叠而不是直接 b-a：1e308 这类有限极值相减会溢出成 Infinity，
 * sin(Infinity)=NaN 会把朝向毒成 NaN。
 * 坏 t 不移动——宁可这一帧保持原朝向，也不要突然跳到终点。
 */
export function lerpAngle(from: number, to: number, t: number): number {
  const a = Number.isFinite(from) ? from : (Number.isFinite(to) ? to : 0)
  const b = Number.isFinite(to) ? to : a
  const k = Number.isFinite(t) ? Math.max(0, Math.min(1, t)) : 0
  const na = Math.atan2(Math.sin(a), Math.cos(a))
  const nb = Math.atan2(Math.sin(b), Math.cos(b))
  const d = Math.atan2(Math.sin(nb - na), Math.cos(nb - na))
  return a + d * k
}

/**
 * 位置纠偏偏移的线性衰减。GameScene 用一个视觉偏移把「服务器纠偏」摊到若干帧里，
 * 这里把那套算术收成纯函数：剩余时间按比例缩小偏移，归零时清干净。
 *
 * demo 自创：保持原有 100ms 线性口径（不是新算法），只是让它可单测、可复用。
 * 非有限输入退到「偏移归零」，不让坏数字进渲染。
 */
export function correctionDecay(
  offset: Pos, remainingMs: number, deltaMs: number, totalMs: number,
): { offset: Pos; remainingMs: number } {
  const span = Number.isFinite(totalMs) && totalMs > 0 ? totalMs : 100
  const left = Number.isFinite(remainingMs) ? Math.max(0, Math.min(span, remainingMs)) : 0
  const dt = Number.isFinite(deltaMs) && deltaMs > 0 ? deltaMs : 0
  const next = Math.max(0, left - dt)
  if (next <= 0) return { offset: { x: 0, y: 0 }, remainingMs: 0 }
  const k = next / span
  const x = Number.isFinite(offset?.x) ? offset.x : 0
  const y = Number.isFinite(offset?.y) ? offset.y : 0
  return { offset: { x: x * k, y: y * k }, remainingMs: next }
}
