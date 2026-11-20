import type { Pos } from './moveGuard'

/**
 * 轴分离碰撞滑动。整段位移被挡住时，依次尝试只走 x、只走 y，
 * 让角色沿障碍边缘滑过去而不是粘在墙上。
 *
 * demo 自创：这是给视觉/预测层用的轻量滑动，不替换 shared/sim 的权威
 * settle（那套是多 lane 校验过的确定性逻辑，不能动）。
 * 非有限坐标/位移退到起点；起点坏退原点。返回新对象。
 */
export function slideMove(
  from: Pos, delta: Pos, blocked: (x: number, y: number) => boolean,
): Pos {
  // 起点任一分量坏就整单退原点（与 finitePos 同口径），不留下半个坏坐标
  if (!Number.isFinite(from?.x) || !Number.isFinite(from?.y)) return { x: 0, y: 0 }
  const fx = from.x
  const fy = from.y
  const dx = Number.isFinite(delta?.x) ? delta.x : 0
  const dy = Number.isFinite(delta?.y) ? delta.y : 0
  const full = { x: fx + dx, y: fy + dy }
  if (!Number.isFinite(full.x) || !Number.isFinite(full.y)) return { x: fx, y: fy }
  if (!blocked(full.x, full.y)) return full
  const onlyX = { x: fx + dx, y: fy }
  if (!blocked(onlyX.x, onlyX.y)) return onlyX
  const onlyY = { x: fx, y: fy + dy }
  if (!blocked(onlyY.x, onlyY.y)) return onlyY
  return { x: fx, y: fy }
}
