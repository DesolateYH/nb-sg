/**
 * 剧情任务目标「去哪儿」：把当前主线任务的杀怪 / 采集目标映射成地图上的圈。
 *
 * 为什么要做：悬赏已经能在地图上圈出刷新点与采集点（targetSpots），但主线任务的
 * kill / collect 目标只有一句文字提示，玩家要自己去找「竹叶青在哪」。这里直接复用
 * targetSpots 的 mobSpawnSpots / gatherSpots，坐标仍只来自 MOB_SPAWNS 与 GATHER_NODES。
 *
 * talk（找 NPC）与 explore（去驿站）不在这里处理：它们的目标不是 TargetSpots 的三种
 * 地方（刷新点 / 采集点 / 木牌），硬塞进去会让圈画错，返回 null 由调用方走原文字提示。
 *
 * 纯派生，不进协议、不进存档。计划调用方：client/ui/questBar.ts 的任务栏地图圈
 * （本轮只提供纯函数，接线另议）。
 *
 * ⚠ 圈的半径沿用 targetSpots 的 demo 自创值。
 */
import { gatherSpots, mobSpawnSpots, type TargetSpots } from './domain/targetSpots'
import { MOBS } from './mobs'
import { ITEMS } from './items'
import { storyQuestOf } from './storyQuest'
import type { ItemId, MobType } from './types'

/** 只认对象自有键，挡住 toString / constructor 这类原型链键 */
function hasOwn(table: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(table, key)
}

/**
 * 当前任务目标去哪儿。未知任务、talk / explore 任务、目标不在表里时返回 null。
 * 返回的 spots 每次都是新对象，调用方改了不会写回静态表。
 */
export function storyObjectiveSpots(questId: unknown): TargetSpots | null {
  const def = storyQuestOf(questId)
  if (!def) return null
  const { type, target } = def.objective
  if (type === 'kill') {
    if (!hasOwn(MOBS, target)) return null
    return {
      kind: 'spawn',
      targetName: MOBS[target as MobType].name,
      spots: mobSpawnSpots(target as MobType),
    }
  }
  if (type === 'collect') {
    if (!hasOwn(ITEMS, target)) return null
    return {
      kind: 'node',
      targetName: ITEMS[target as ItemId].name,
      spots: gatherSpots(target as ItemId),
    }
  }
  return null
}
