/**
 * 主线进度的百分比里程碑（25/50/75/100）。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏顶部的主线总进度条，到档时给一行提示（「主线已过半」），
 * 进度条本身只画 done/total。档位与阈值都是 demo 自创。
 * 完成集合来自客户端内存，是外部输入：只认 storyQuest 里存在的字符串 id，其余忽略。
 */

import { STORY_QUESTS, storyQuestOf } from './storyQuest'

export const STORY_MILESTONE_TIERS: readonly number[] = [25, 50, 75, 100]

export interface StoryMilestones {
  done: number
  total: number
  /** 向下取整的百分比 */
  percent: number
  /** 已达到的档位（升序） */
  reached: number[]
  /** 下一个未达到的档位，全部达到时为 null */
  next: number | null
}

export function storyMilestones(completed: unknown): StoryMilestones {
  const total = STORY_QUESTS.length
  const seen = new Set(
    Array.isArray(completed)
      ? completed.filter((v): v is string => typeof v === 'string' && storyQuestOf(v) !== null)
      : [],
  )
  const done = seen.size
  // 用整数交叉相乘判档，避免 done/total 的浮点误差把 25% 判成 24.999…
  const reached = STORY_MILESTONE_TIERS.filter((t) => done * 100 >= t * total)
  const next = STORY_MILESTONE_TIERS.find((t) => !reached.includes(t)) ?? null
  return { done, total, percent: Math.floor((done * 100) / total), reached, next }
}
