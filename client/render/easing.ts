/**
 * 表现层缓动。纯函数，node 可单测。
 *
 * 跑↔停的混合权重过去用 `cur += (target-cur) * min(1, dt/BLEND_MS)`：
 * 这是一阶欧拉近似，同样的真实时长在不同帧率下走出的曲线不同——
 * 60fps 和 30fps 的收腿速度不一样。改成指数形式，
 * `cur += (target-cur) * (1 - exp(-dt/tau))`，拆分 dt 后结果相同。
 *
 * tau 与 epsilon 都是 **demo 自创的表现参数**，不参与服务端移速 / 寻路。
 */

/** 收敛到这个距离就吸附到目标，避免长尾残余让步态一直微抖 */
export const SETTLE_EPS = 1e-3

export function approach(
  current: number,
  target: number,
  dtMs: number,
  timeConstantMs: number,
): number {
  const cur = Number.isFinite(current) ? current : 0
  const tgt = Number.isFinite(target) ? target : 0
  // 坏 dt 当「这一帧不推进」；坏 tau 退化成 1ms，保证仍有确定的收敛速度
  const dt = Number.isFinite(dtMs) && dtMs > 0 ? dtMs : 0
  const tau = Number.isFinite(timeConstantMs) && timeConstantMs > 0 ? timeConstantMs : 1
  if (dt === 0) return cur
  const next = cur + (tgt - cur) * (1 - Math.exp(-dt / tau))
  return Math.abs(next - tgt) <= SETTLE_EPS ? tgt : next
}
