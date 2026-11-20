/**
 * 移动速度渐变。**demo 自创参数**（非官方数值，只影响屏幕表现）：
 * 起步按 accel 逐步提速，急停按更大的 decel 收住 —— 生硬的匀速启停
 * 是「纸片人滑动感」的主要来源。dt 单位秒。
 */

/**
 * 朝目标速度逼近，加速与减速可用不同速率。
 * 任一输入非有限时退到当前速度（当前值也坏则退 0），不把 NaN 喂进渲染；
 * 非正速率视为瞬时到位，不把角色卡在原地。
 */
export function accelerateToward(
  current: number, target: number, dt: number, accel: number, decel: number,
): number {
  // 当前速度坏了就整帧不动（退 0），不要拿 0 当起点继续朝目标跑一大步
  if (!Number.isFinite(current)) return 0
  const cur = current
  const dst = Number.isFinite(target) ? target : cur
  if (!Number.isFinite(dt) || dt <= 0) return cur
  const diff = dst - cur
  if (diff === 0) return cur
  const rate = diff > 0 ? accel : decel
  if (!Number.isFinite(rate)) return cur
  if (rate <= 0) return dst
  const step = rate * dt
  if (Math.abs(diff) <= step) return dst
  return cur + Math.sign(diff) * step
}
