/**
 * 九域支线（省级任务）的 hunt / gather 目标「去哪儿」，与主线的 storyObjectiveSpots 同一套规则。
 *
 * 为什么要做：province 任务的 hunt / gather 只有一句文字提示，玩家要自己找刷新点与采集点。
 * 进度按目标 id 计数（provinceQuestProgress），不看位置，所以「去哪儿」只能指向
 * MOB_SPAWNS 与 GATHER_NODES 这两张表里现有的点。
 *
 * reach（到某域）与 gate（过关隘）不是 TargetSpot 的三种地方之一，返回 null，由调用方走原文字提示。
 * 纯派生，不进协议、不进存档。计划调用方：client/ui/questBar.ts 的任务栏地图圈（本轮仅纯函数，
 * 接线另议）。
 */
import { objectiveSpotsOf } from '../storyQuestSpots'
import { provinceQuestOf } from './provinceQuests'
import type { TargetSpots } from '../domain/targetSpots'

/** 省级任务目标去哪儿。未知任务、reach / gate 任务返回 null */
export function provinceObjectiveSpots(questId: unknown): TargetSpots | null {
  const def = provinceQuestOf(questId)
  return def ? objectiveSpotsOf(def.objective.kind, def.objective.target) : null
}
