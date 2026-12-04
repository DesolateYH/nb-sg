/**
 * 九域支线 gate 目标的定位点：去过某道域界关隘。
 *
 * 为什么要做：gate 任务只有一句文字（「从中州南面的关隘探入幽墟」），地图上没有点。
 * 关隘锚点与名字都已在 borderSegments 里，这里直接取，半径沿用 GATE_RADIUS（与 gateAt
 * 判定「在关隘口」用的是同一个阈值）。
 *
 * hunt / gather 走 provinceQuestSpots 的刷新点 / 采集点；reach（到某域）只有开篇一个任务，
 * 且玩家出生就在中州，不另画点，返回 null。纯派生，不进协议、不进存档。
 * 计划调用方：client/ui/questBar.ts 的任务栏地图点（本轮仅纯函数，接线另议）。
 */
import { GATE_RADIUS, gateLabel, segmentById } from './borderSegments'
import { provinceQuestOf } from './provinceQuests'

export interface ProvinceWaypoint {
  name: string
  x: number
  y: number
  radius: number
}

/** gate 任务的关隘定位点。其它种类、未知任务、目标不是真关隘时返回 null */
export function provinceObjectiveWaypoint(questId: unknown): ProvinceWaypoint | null {
  const def = provinceQuestOf(questId)
  if (!def || def.objective.kind !== 'gate') return null
  const seg = segmentById(def.objective.target)
  if (!seg) return null
  return { name: gateLabel(seg), x: seg.gate.x, y: seg.gate.y, radius: GATE_RADIUS }
}
