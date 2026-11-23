/**
 * 剩余路径读数。**纯函数**，不碰 Phaser / 模拟层，可在 node 单测。
 *
 * 为什么需要：右键点地后角色沿一条 A* 折线走，玩家想知道「还有多远、几个
 * 拐点」—— 尤其在长路上判断要不要改道或去驿站。path 是客户端预测 sudah 有的
 * 派生状态（不进协议），这里只把它读成两个数，交给 HUD / 引导显示。
 *
 * demo 自创：距离单位「步」= 1 世界单位（和 navHints.distanceLabel 同口径）。
 */
export interface PathRemain {
  /** 沿折线的总长度（世界单位） */
  steps: number
  /** 还要经过几段（折线段数 = 有效点数 − 1） */
  waypoints: number
}

/**
 * 沿折线累加各段长度。坏坐标的点跳过（不传播 NaN）；可选的 `from` 作为
 * 起点插在最前面（玩家当前位置到首点那一段也计入）。少于两个有效点返回零。
 */
export function pathRemainingLength(
  path: readonly { x: number; y: number }[],
  from?: { x: number; y: number },
): PathRemain {
  if (!Array.isArray(path)) return { steps: 0, waypoints: 0 }
  const pts: { x: number; y: number }[] = []
  if (from && Number.isFinite(from.x) && Number.isFinite(from.y)) pts.push(from)
  for (const p of path) {
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) pts.push(p)
  }
  if (pts.length < 2) return { steps: 0, waypoints: 0 }
  let steps = 0
  for (let i = 1; i < pts.length; i++) {
    steps += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
  }
  // 段数只数「有效点之间」的段：from 若与首点重合仍是一段，长度 0 不算少
  return { steps: Number.isFinite(steps) ? steps : 0, waypoints: pts.length - 1 }
}
