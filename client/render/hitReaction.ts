/**
 * 受击硬直的节奏曲线。**纯数据函数**，不碰渲染对象与时钟。
 *
 * 为什么要一条曲线：挨打时如果只是把角色整体闪白一下，读出来是「掉血了」，
 * 不是「被打断了」。把硬直做成快起势、慢恢复的两段包络，武器与身体先被
 * 顶开再缓缓回位，玩家余光就能读出这一下有没有把自己打停。
 *
 * 起势比例与形状都是 **demo 自创的手感参数**（官方不公布受击帧数据）。
 * 这一层只产出 0..1 的强度与「是否处于恢复段」，画法仍交给 Actors / Effects，
 * 不碰状态系统与权威硬直（MobState.hitstop）。
 */

/** 起势占整段硬直的比例：顶开要快，回位要慢 */
export const STAGGER_RISE = 0.15

/**
 * 受击强度 0..1。0 时刻起势、起势末到 1、随后线性回落到时长结束的 0。
 * 负时间 / 坏输入 / 非法时长一律 0（无受击），绝不把 NaN 流进绘制。
 */
export function staggerIntensity(elapsed: number, duration: number): number {
  if (!Number.isFinite(elapsed) || !Number.isFinite(duration) || duration <= 0) return 0
  if (elapsed <= 0 || elapsed >= duration) return 0
  const rise = duration * STAGGER_RISE
  if (elapsed < rise) return elapsed / rise
  return Math.max(0, 1 - (elapsed - rise) / (duration - rise))
}

/**
 * 是否处于恢复段（起势结束之后、时长走完之前）。
 * 起势那一下是「被打中」，恢复段才是「正在站稳」—— 两者画法不同。
 */
export function staggerRecovering(elapsed: number, duration: number): boolean {
  if (!Number.isFinite(elapsed) || !Number.isFinite(duration) || duration <= 0) return false
  // 与 staggerIntensity 同式：受击那一帧不算恢复。次正规数时长下 rise 会
  // 下溢成 0，少了这一句就会把 elapsed=0 判成恢复，而强度明明是 0。
  if (elapsed <= 0) return false
  const rise = duration * STAGGER_RISE
  return elapsed >= rise && elapsed < duration
}
