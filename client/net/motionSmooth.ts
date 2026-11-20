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
