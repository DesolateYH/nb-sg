/**
 * HUD 数值变化的补间：**纯数据**，不碰 Phaser / DOM，可在 node 单测。
 *
 * 为什么要：HP 这种数字从 100 直接跳到 80，余光只看到「变了」而读不出「掉了多少」。
 * 按半衰期逼近目标，数字会快速滚过去。**关键：补间状态保持浮点，只在最后显示时取整**
 * —— 若每帧都 Math.round 回整数，60fps 下亚单位步长会被抹掉，读数永远卡在旧值。
 * 半衰期与最小步长都是 demo 自创，官方资料站没有这类参数。
 *
 * 数值仍来自服务端快照，这里只改「读数怎么过渡」，不改协议、不改模拟层、不改存档。
 */

/** demo 自创：每 110ms 走完剩余距离的一半 */
export const HUD_TWEEN_HALFLIFE_MS = 110
/** demo 自创：每帧至少推进 0.25 单位，保证小差值也能逐帧前进 */
const MIN_STEP = 0.25

/**
 * 指数逼近。dt<=0 / 非有限、半衰期非正、端点非有限都退化到稳定值，绝不传播 NaN。
 * 差值已小于半个单位时直接吸附到目标，避免永远差一点点。
 */
export function approachNumber(
  current: number,
  target: number,
  dtMs: number,
  halfLifeMs: number = HUD_TWEEN_HALFLIFE_MS,
): number {
  if (!Number.isFinite(current)) return Number.isFinite(target) ? target : 0
  if (!Number.isFinite(target)) return current
  if (!Number.isFinite(dtMs) || dtMs <= 0 || !Number.isFinite(halfLifeMs) || halfLifeMs <= 0) {
    return current
  }
  if (Math.abs(target - current) < 0.5) return target
  const k = 1 - 2 ** (-dtMs / halfLifeMs)
  const next = current + (target - current) * k
  // 不越过目标（浮点误差也不能把 80 滚到 79.999）
  return target > current ? Math.min(next, target) : Math.max(next, target)
}

/**
 * 一帧之后的 HUD 读数（**浮点**）。在原指数逼近上叠一个最小步长下限：
 * 60fps 时 16.7ms 只走 10% 距离，差值 3 时每帧 0.3，若调用方取整就会卡住，
 * 这里保底推进 MIN_STEP，让任何整数差值都能在有限帧内读出变化。
 */
export function hudReadout(shown: number, target: number, dtMs: number): number {
  // 时间非法就别推进（否则最小步长会在停帧/负 dt 时把读数一点点挪走）
  if (!Number.isFinite(dtMs) || dtMs <= 0) {
    return Number.isFinite(shown) ? shown : (Number.isFinite(target) ? target : 0)
  }
  const next = approachNumber(shown, target, dtMs)
  if (!Number.isFinite(next) || !Number.isFinite(shown) || !Number.isFinite(target)) return next
  if (target === shown) return target
  const step = Math.min(Math.abs(target - shown), MIN_STEP)
  return target > shown ? Math.max(next, shown + step) : Math.min(next, shown - step)
}

/** 显示时才取整：把浮点读数四舍五入成整数；非有限退化为 0。 */
export function displayInt(value: number): number {
  return Number.isFinite(value) ? Math.round(value) : 0
}
