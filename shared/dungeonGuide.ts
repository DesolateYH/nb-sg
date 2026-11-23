import { dungeonIds, dungeonOf, type DungeonId } from './dungeon'
import { computeDungeonReward, dungeonRewardText } from './dungeonReward'
import type { DifficultyId } from './dungeonDifficulty'

/**
 * 副本文案。
 *
 * 到这一轮，副本的定义 / 难度 / 进度 / 奖励 / 每日 / 组队 / boss / 分层 /
 * 结算都齐了，但玩家在入口页看到的还是一句话都没有。这里把那堆纯函数
 * 的结果拼成入口提示与奖励预览：所有数字都来自既有表与计算函数，不给
 * 任何一处另抄常量 —— 定义表改了，文案自动跟着变。
 *
 * 纯字符串派生，两端共用；不进协议、不进存档。
 */
/** 入口那行提示：名字 / 门槛 / 层数 / 守关 boss，坏副本给空串 */
export function dungeonEntryHint(id: DungeonId): string {
  const def = dungeonOf(id)
  if (def === null) return ''
  return `${def.name} · 入口 Lv.${def.entryLevel} · ${def.layers} 层 · 守关：${def.bossName}`
}

/** 奖励预览：直接复用结算奖励的文本，坏副本 / 难度给空串 */
export function dungeonRewardPreview(id: DungeonId, difficulty: DifficultyId): string {
  const reward = computeDungeonReward(id, difficulty, 1, false)
  if (reward === null) return ''
  const text = dungeonRewardText(reward)
  return text === '' ? '' : `预计 ${text}`
}

/** 副本列表：一张一行，行序与 dungeonIds 一致 */
export function dungeonListText(): string {
  return dungeonIds().map((id) => dungeonEntryHint(id)).join('\n')
}
