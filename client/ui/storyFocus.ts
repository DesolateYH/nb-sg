import type { TargetSpots } from '../../shared/domain/targetSpots'
import { storyInputWithChannels, type StoryChannels } from '../../shared/storyQuestAdapter'
import { storyObjectiveSpots } from '../../shared/storyQuestSpots'
import { storyStatesFor } from '../../shared/storyQuestState'

/**
 * 主线「当前一步」要在全屏地图上圈出的刷新点 / 采集点。
 *
 * 选步与 shared/storyQuestGuide.ts 的 storyHint 同一优先级（ready > active > available），
 * 所以地图上圈的正是任务栏那句引导所说的那一步。
 * - 目标已达成（ready）：该回去领奖了，不再圈目标，返回 null；
 * - 找 NPC / 去驿站（talk / explore）：没有刷新点可圈，返回 null，文字引导照旧；
 * - 主线全部领完、坏输入：返回 null。
 *
 * 纯函数，不进协议、不进存档。claimed / achieve / channels 与 storyHudGuide 同一口径。
 */
export function storyFocusSpots(
  claimed: unknown, achieve: unknown, channels: StoryChannels | unknown,
): TargetSpots | null {
  const list: readonly unknown[] = Array.isArray(claimed) ? claimed : []
  const rows = storyStatesFor(list, storyInputWithChannels(achieve, channels))
  const pick = rows.find((r) => r.status === 'ready')
    ?? rows.find((r) => r.status === 'active')
    ?? rows.find((r) => r.status === 'available')
  if (!pick || pick.id === null || pick.status === 'ready') return null
  return storyObjectiveSpots(pick.id)
}
