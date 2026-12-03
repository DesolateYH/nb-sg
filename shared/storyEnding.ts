/**
 * 主线通关总结：全部步骤完成后，给一行累计奖励。纯函数；不进协议/存档。
 *
 * 调用方（计划）：交差最后一步成功后，接在章节横幅之后显示一次；之后任务栏总览页常驻这一行。
 * 判据复用 storyAllDone，累计值复用 storyTotalRewards（即各步 storyRewardOf 之和），不另算。
 */

import { storyAllDone } from './storyQuestGraph'
import { storyTotalRewards } from './storyQuestReward'

/** 全部完成时返回一行总结，否则空串 */
export function storyEndingLine(completed: unknown): string {
  if (!Array.isArray(completed) || !storyAllDone(completed)) return ''
  const total = storyTotalRewards(completed)
  return `主线已通关 · 累计 ${total.wuzhu} 五铢 · ${total.exp} 经验`
}
