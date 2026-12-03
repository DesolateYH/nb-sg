/**
 * 地标巡礼路线 —— 从当前位置出发，把尚未认过的地标按「贪心最近邻」排成一条顺路的线。
 *
 * 为什么要做：landmarkNextUnseen 只指出最近的一处，玩家想一口气去认完剩下的地标时
 * 需要整条顺序与每段多远。与 exploreRoute（驿站）对称，判据同样只认真 id，不进协议、
 * 不进存档。
 *
 * ⚠ 「贪心最近邻」只是 demo 口径，不是最短路线；段长按整数像素取整。
 */
import { LANDMARKS, landmarkPos } from './landmarks'

export interface LandmarkTourStep {
  order: number
  landmarkId: string
  landmarkName: string
  /** 从上一处（或起点）到这一处的直线距离，整数像素 */
  legPx: number
  text: string
}

export interface LandmarkTour {
  steps: LandmarkTourStep[]
  totalPx: number
}

export function landmarkTour(
  x: number,
  y: number,
  seen: readonly string[],
): LandmarkTour {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { steps: [], totalPx: 0 }
  const known = new Set(Array.isArray(seen) ? seen : [])
  const remain = LANDMARKS.filter((l) => !known.has(l.id))

  const steps: LandmarkTourStep[] = []
  let cx = x
  let cy = y
  let totalPx = 0
  while (remain.length > 0) {
    let bi = 0
    let bestD = Infinity
    for (let i = 0; i < remain.length; i++) {
      const p = landmarkPos(remain[i])
      const d = Math.hypot(p.x - cx, p.y - cy)
      if (d < bestD) { bestD = d; bi = i }
    }
    const l = remain.splice(bi, 1)[0]
    const p = landmarkPos(l)
    const legPx = Math.round(bestD)
    totalPx += legPx
    steps.push({
      order: steps.length + 1,
      landmarkId: l.id,
      landmarkName: l.name,
      legPx,
      text: `第 ${steps.length + 1} 处：${l.name}，约 ${legPx} px`,
    })
    cx = p.x
    cy = p.y
  }
  return { steps, totalPx }
}
