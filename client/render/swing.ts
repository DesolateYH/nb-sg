/**
 * 挥击时序。纯函数，node 可单测。
 *
 * 出招是**事件**不是状态：服务端只说「这一帧 anim 是 attack」，不说挥到哪儿。
 * 所以曲线从「出招时刻」起算，而不是对时间取模——取模出来的是连续锯齿，
 * 角色会一直在那儿风车一样地挥。
 *
 * 这些时长是 **demo 自创的表现参数**，不是官方数值：它们只决定武器在屏幕上
 * 怎么用，不改服务端 attackCd、伤害或任何权威结算。
 */

/** 一次挥击从起手到收招多久。太长会和 attackCd 打架，太短看不见 */
export const SWING_MS = 300
/** 起手占整段的比例。快起慢收才有力道 */
export const SWING_RISE = 0.28

/**
 * nowMs 时刻的挥击进度 0..1。
 *
 * 起手 rise 段线性升到 1，收招段线性落回 0；区间外为 0。
 * 坏输入一律退成「没有挥击」，而不是把 NaN 写进姿态——NaN 会让整只角色的
 * 武器几何消失，而且一旦存进状态就再也收敛不回来。
 */
export function swingAt(
  nowMs: number,
  startMs: number,
  totalMs: number = SWING_MS,
  riseFrac: number = SWING_RISE,
): number {
  const now = Number.isFinite(nowMs) ? nowMs : NaN
  const start = Number.isFinite(startMs) ? startMs : NaN
  if (!Number.isFinite(now) || !Number.isFinite(start)) return 0

  const total = Number.isFinite(totalMs) && totalMs > 0 ? totalMs : SWING_MS
  let rise = Number.isFinite(riseFrac) ? riseFrac : SWING_RISE
  // rise 必须是开区间 (0,1)，否则分母为 0 或负数，曲线会翻出 0..1
  if (!(rise > 0 && rise < 1)) rise = SWING_RISE

  const u = (now - start) / total
  if (!(u >= 0 && u <= 1)) return 0
  return u < rise ? u / rise : 1 - (u - rise) / (1 - rise)
}

/**
 * 是否允许一次新的出招把上一挥重新开始。
 * 起手阶段（u < rise）重入会让武器每次都停在起手那一小段，永远伸不出去；
 * 过峰之后重入才重置，这样高攻速下每一挥仍能达到峰值。
 */
export function shouldRestartStrike(
  nowMs: number,
  lastStartMs: number,
  totalMs: number = SWING_MS,
  riseFrac: number = SWING_RISE,
): boolean {
  if (!Number.isFinite(nowMs)) return false
  if (!Number.isFinite(lastStartMs)) return true
  const total = Number.isFinite(totalMs) && totalMs > 0 ? totalMs : SWING_MS
  let rise = Number.isFinite(riseFrac) ? riseFrac : SWING_RISE
  if (!(rise > 0 && rise < 1)) rise = SWING_RISE
  const u = (nowMs - lastStartMs) / total
  return !(u >= 0 && u < rise)
}
export type SwingPhase = 'rise' | 'fall'

/**
 * 挥击的进度与阶段。起手 / 收招共用 swingAt 的曲线，但阶段单独给出，
 * 让武器在收招时走一条带跟随的路径，而不是原路返回。
 */
export function swingInfoAt(
  nowMs: number,
  startMs: number,
  totalMs: number = SWING_MS,
  riseFrac: number = SWING_RISE,
): { amount: number; phase: SwingPhase | null } {
  const amount = swingAt(nowMs, startMs, totalMs, riseFrac)
  if (amount === 0) return { amount, phase: null }
  const total = Number.isFinite(totalMs) && totalMs > 0 ? totalMs : SWING_MS
  let rise = Number.isFinite(riseFrac) ? riseFrac : SWING_RISE
  if (!(rise > 0 && rise < 1)) rise = SWING_RISE
  const u = (nowMs - startMs) / total
  return { amount, phase: u < rise ? 'rise' : 'fall' }
}

/**
 * 某一步挥击进度下武器的角度。收招段额外甩出一段跟随弧（sin 半周），
 * 两端仍与起手段重合，所以不会在峰值或静止位跳变。
 */
export function weaponAngle(
  swing: number,
  phase: SwingPhase | null,
  rest: number,
  sweep: number,
  follow: number,
): number {
  const s = Number.isFinite(swing) ? Math.min(1, Math.max(0, swing)) : 0
  const r = Number.isFinite(rest) ? rest : 0
  const w = Number.isFinite(sweep) ? sweep : 0
  const f = Number.isFinite(follow) ? follow : 0
  const base = r - s * w
  if (phase !== 'fall') return base
  return base - Math.sin((1 - s) * Math.PI) * f
}
