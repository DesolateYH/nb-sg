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
  // 朝向没变时折叠出的 d 恒为 0，原公式就是 a + 0*k。快照之间 facing 不变的
  // 情形很常见，直接早退省掉 2 次 atan2 与 4 次 sin/cos（写法保留 a+0*k 的舍入）。
  if (a === b) return a + 0 * k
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

/**
 * 远端位置预测：按快照速度把位置外推 leadMs 毫秒，位移长度限幅 maxPx。
 *
 * demo 自创参数：leadMs 通常取半个 RTT，maxPx 与 Interpolator/Reconciler
 * 的瞬移阈值 240 同口径 —— 补包时不要凭预测把人甩过整张图。
 * 非有限输入退到起点；起点坏退原点。
 */
export function predictLead(pos: Pos, vel: Pos, leadMs: number, maxPx: number): Pos {
  // 与 finitePos 同口径：起点任一分量坏就整单退原点，不留下半个坏坐标
  if (!Number.isFinite(pos?.x) || !Number.isFinite(pos?.y)) return { x: 0, y: 0 }
  const px = pos.x
  const py = pos.y
  const vx = Number.isFinite(vel?.x) ? vel.x : 0
  const vy = Number.isFinite(vel?.y) ? vel.y : 0
  const lead = Number.isFinite(leadMs) ? Math.max(0, leadMs) : 0
  const cap = Number.isFinite(maxPx) && maxPx > 0 ? maxPx : 0
  if (lead === 0 || cap === 0) return { x: px, y: py }
  // 先按最大分量归一化：vx*lead 对极大有限速度会溢出成 Infinity，
  // 之后 Inf/Inf 会得到 NaN。归一化后长度用 min 限幅，溢出的 raw 直接取 cap。
  const m = Math.max(Math.abs(vx), Math.abs(vy))
  if (m === 0) return { x: px, y: py }
  const ux = vx / m
  const uy = vy / m
  // ux/uy 已按最大分量归一，向量长度还要乘 uLen；限幅的是欧氏长度，
  // 所以钳住之后要把 cap 换回「最大分量」口径再乘回 ux/uy。
  const uLen = Math.hypot(ux, uy)
  // 先除后乘：m*lead 对 1e308×100 这类会溢出成 Infinity，令本没超限的
  // 位移被误判为超限、直接钳到整条 cap（10 倍误差）。
  const raw = m * (lead / 1000)
  const dlen = raw * uLen > cap ? cap / uLen : raw
  const ox = px + ux * dlen
  const oy = py + uy * dlen
  // 起点与位移都极大时相加仍可能溢出；退到起点，不要放出 Infinity
  if (!Number.isFinite(ox) || !Number.isFinite(oy)) return { x: px, y: py }
  return { x: ox, y: oy }
}

/**
 * 平滑纠偏：从 current 朝 target 走，单步位移不超过 maxStep（匀速逼近）。
 *
 * demo 自创：给中等纠偏用 —— 比「一次吸附」柔和，又不会像指数平滑那样
 * 永远差一截。剩余距离不足一步时精确落到 target，绝不过冲。
 * 非有限输入退到起点；起点坏退原点；非正 maxStep 不动。
 */
export function smoothCorrectionStep(current: Pos, target: Pos, maxStep: number): Pos {
  // 起点任一分量坏就整单退原点（与 finitePos 同口径）
  if (!Number.isFinite(current?.x) || !Number.isFinite(current?.y)) return { x: 0, y: 0 }
  const cx = current.x
  const cy = current.y
  // 目标任一分量坏就整单忽略这次纠偏，不顺着半个坏坐标走
  const targetOk = Number.isFinite(target?.x) && Number.isFinite(target?.y)
  const tx = targetOk ? target!.x : cx
  const ty = targetOk ? target!.y : cy
  if (!Number.isFinite(maxStep) || maxStep <= 0) return { x: cx, y: cy }
  const dx = tx - cx
  const dy = ty - cy
  const d = Math.hypot(dx, dy)
  if (!Number.isFinite(d) || d === 0) return { x: cx, y: cy }
  if (d <= maxStep) return { x: tx, y: ty }
  const k = maxStep / d
  return { x: cx + dx * k, y: cy + dy * k }
}
