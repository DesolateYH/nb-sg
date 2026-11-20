import { bearingLabel, distanceLabel, etaText } from './navHints'

/**
 * 寻路指引那一行的**读数**：把方位、距离、ETA 拼成一句。纯函数。
 *
 * 为什么要：自动寻路时玩家看着角色走却不知道「还要往哪、多远、多久」，
 * 分开的三处读数要东拼西凑。一句「东 · 300 步 · 约 2 秒」给全，HUD 直接写。
 * 复用 navHints 那三个纯函数，文案口径一致（坏输入各自返回空串）。
 *
 * demo 自创：这句文案与「步」单位都是自创。
 */
export function routeReadout(
  dx: number, dist: number, speed: number,
): string {
  // dx 坏读数直接放弃整句（bearingLabel 对坏 dx 返回空串会把「无方位」误读成有效读数）
  if (!Number.isFinite(dx) || !Number.isFinite(dist) || dist < 0
    || !Number.isFinite(speed) || speed <= 0) return ''
  const bearing = bearingLabel(dx, 0) // 只按水平位移报方位的简化版
  const parts: string[] = []
  if (bearing.length > 0) parts.push(bearing)
  const d = distanceLabel(dist)
  if (d.length > 0) parts.push(d)
  const eta = etaText(dist, speed)
  if (eta.length > 0) parts.push(eta)
  return parts.join(' · ')
}
