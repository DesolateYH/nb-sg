import type { TargetSpots } from '../../shared/domain/targetSpots'
import { bearingFromVillage } from '../../shared/domain/targetSpots'
import { storyInputWithChannels, type StoryChannels } from '../../shared/storyQuestAdapter'
import { storyObjectiveSpots } from '../../shared/storyQuestSpots'
import { storyObjectiveWaypoint, type StoryWaypoint } from '../../shared/storyQuestWaypoint'
import { storyStatesFor } from '../../shared/storyQuestState'

/**
 * 主线「当前一步」要在全屏地图上圈出的位置。
 *
 * 选步与 shared/storyQuestGuide.ts 的 storyHint 同一优先级（ready > active > available），
 * 所以地图上圈的正是任务栏那句引导所说的那一步。
 * - 杀怪 / 采集：圈刷新点或采集点（storyFocusSpots）；
 * - 找 NPC / 去驿站：圈 NPC 或驿站本身（storyFocusPoint）；
 * - 目标已达成（ready）：该回去领奖了，两者都返回 null；主线全通、坏输入同样 null。
 *
 * 纯函数，不进协议、不进存档。claimed / achieve / channels 与 storyHudGuide 同一口径。
 */

/** 当前一步的任务 id；没有可圈的一步（全通、待领奖、坏输入）返回 null */
function focusIdOf(claimed: unknown, achieve: unknown, channels: StoryChannels | unknown): string | null {
  const list: readonly unknown[] = Array.isArray(claimed) ? claimed : []
  const rows = storyStatesFor(list, storyInputWithChannels(achieve, channels))
  const pick = rows.find((r) => r.status === 'ready')
    ?? rows.find((r) => r.status === 'active')
    ?? rows.find((r) => r.status === 'available')
  if (!pick || pick.id === null || pick.status === 'ready') return null
  return pick.id
}

/** 当前一步是杀怪 / 采集时，要圈的刷新点 / 采集点 */
export function storyFocusSpots(
  claimed: unknown, achieve: unknown, channels: StoryChannels | unknown,
): TargetSpots | null {
  const id = focusIdOf(claimed, achieve, channels)
  return id === null ? null : storyObjectiveSpots(id)
}

/** 当前一步是找 NPC / 去驿站时，要圈的那个点（圈的半径即交互范围） */
export function storyFocusPoint(
  claimed: unknown, achieve: unknown, channels: StoryChannels | unknown,
): StoryWaypoint | null {
  const id = focusIdOf(claimed, achieve, channels)
  return id === null ? null : storyObjectiveWaypoint(id)
}

/**
 * 找人 / 去驿站那一步在地图底部的一行：名字 + 它在中心村的方位与距离。
 * 写「在中心村」而不写「在你这儿」，和 spotsFoot 的口径一致：中心村不动，玩家在动。
 */
export function storyWaypointFoot(wp: StoryWaypoint): string {
  const b = bearingFromVillage(wp.x, wp.y)
  return `主线要去${wp.name}，在中心村${b.dir} ${b.dist}`
}
