import { bearingLabel, distanceLabel } from './navHints'

/**
 * 方位与距离合成一句：纯函数，不碰 Phaser / DOM，可在 node 里单测。
 *
 * 为什么要：方位（东北）和距离（141 步）分开画时，玩家要在两处各读一眼才能拼出
 * 「东北方 141 步」。合成一句，一眼读完。
 *
 * 复用 navHints 的 bearingLabel 与 distanceLabel，不另造方位表与步数口径。
 * 几乎原地时方位为空，只报距离；坏输入与距离溢出返回空串。
 * ⚠ 文案「方」字与合成格式是 demo 自创。
 */
export function bearingDistanceText(dx: number, dy: number): string {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return ''
  const dist = distanceLabel(Math.hypot(dx, dy))
  if (!dist) return ''
  const dir = bearingLabel(dx, dy)
  return dir ? `${dir}方 ${dist}` : dist
}
