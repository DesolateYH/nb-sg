/**
 * 剧情任务「去哪儿」的另一半：talk（找 NPC）与 explore（去驿站）目标的一个定位点。
 *
 * 为什么要做：kill / collect 已由 storyQuestSpots 圈出刷新点与采集点，但 talk / explore
 * 目标只有文字（「去村北货郎摊」），地图上没有对应的点。这里直接取 NPCS 与 WAYSTATIONS
 * 的静态坐标，半径沿用各自的交互范围（NPC_RANGE / WAYSTATION_RANGE），两者都与服务端
 * 判定「到了」所用的范围一致。
 *
 * NPC 的坐标是固定的（日程层只改叙事，不改位置，见 npcSchedule），所以这里不需要 tick。
 * 纯派生，不进协议、不进存档。计划调用方：client/ui/questBar.ts 的任务栏地图点（本轮
 * 仅纯函数，接线另议）。
 */
import { NPCS, NPC_RANGE } from './npc'
import { WAYSTATIONS, WAYSTATION_RANGE } from './waystation'
import { storyQuestOf } from './storyQuest'

export interface StoryWaypoint {
  /** 要找的人或地方的名字：NPC 名或驿站名 */
  name: string
  x: number
  y: number
  /** 站进这个圈里就算到了，与服务端判定范围一致 */
  radius: number
}

/**
 * talk / explore 任务的定位点。kill / collect、未知任务、目标不在表里时返回 null。
 * 每次返回新对象，调用方改了不会写回静态表。
 */
export function storyObjectiveWaypoint(questId: unknown): StoryWaypoint | null {
  const def = storyQuestOf(questId)
  if (!def) return null
  const { type, target } = def.objective
  if (type === 'talk') {
    const npc = NPCS.find((n) => n.id === target)
    return npc ? { name: npc.name, x: npc.x, y: npc.y, radius: NPC_RANGE } : null
  }
  if (type === 'explore') {
    const w = WAYSTATIONS.find((v) => v.id === target)
    return w ? { name: w.name, x: w.x, y: w.y, radius: WAYSTATION_RANGE } : null
  }
  return null
}
