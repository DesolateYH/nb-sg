/**
 * 主线任务状态机。纯函数；不进协议/存档。
 *
 * 一条任务的五态：
 *   locked → available → active → ready → done
 *  - locked   前置还没领过奖
 *  - available 前置齐了，但一点进度都没有
 *  - active   有进度、没做满
 *  - ready    目标做满、奖励未领
 *  - done     奖励已领（领奖标记只在内存，入存档要 schema → DEFERRED.md）
 *
 * 「解锁」看的是领奖而不是做完：链的意义就是一步步把奖励领走才算往下走。
 * done 与 locked 都优先于进度——已领奖的不会因为进度清零倒退，没解锁的也
 * 不会因为进度爆表跳过前置。
 */

import { storyQuestOf, type StoryQuestId } from './storyQuest'
import { storyChainOrder, storyUnlocked } from './storyQuestGraph'
import { storyQuestProgress, type StoryProgressInput } from './storyQuestProgress'

export type StoryQuestStatus = 'locked' | 'available' | 'active' | 'ready' | 'done'

export interface StoryQuestState {
  id: StoryQuestId | null
  status: StoryQuestStatus
}

function claimedSet(claimed: readonly unknown[]): Set<string> {
  return new Set(Array.isArray(claimed) ? claimed.filter((v): v is string => typeof v === 'string') : [])
}

/** 一条任务的状态。未知任务/坏输入 → locked */
export function storyStatusOf(
  id: unknown, claimed: readonly unknown[], input: StoryProgressInput | unknown,
): StoryQuestState {
  if (!storyQuestOf(id)) return { id: null, status: 'locked' }
  const done = claimedSet(claimed)
  if (done.has(id as string)) return { id: id as StoryQuestId, status: 'done' }
  if (!storyUnlocked(id, claimed)) return { id: id as StoryQuestId, status: 'locked' }
  const p = storyQuestProgress(id, input)
  const status: StoryQuestStatus = p.need > 0 && p.got >= p.need
    ? 'ready'
    : (p.got > 0 ? 'active' : 'available')
  return { id: id as StoryQuestId, status }
}

export function storyQuestStatus(
  id: unknown, claimed: readonly unknown[], input: StoryProgressInput | unknown,
): StoryQuestStatus {
  return storyStatusOf(id, claimed, input).status
}

/** 只有 ready 能领奖；其他状态一律不能 */
export function storyCanClaim(status: unknown): boolean {
  return status === 'ready'
}

/**
 * 领奖迁移。返回新的 claimed 数组（不就地改入参），只有当前状态 ready 才追加。
 * 重复领奖 / 未解锁 / 未知任务都不动，坏 claimed 按空集合处理。
 */
export function storyAdvanceClaimed(
  claimed: readonly unknown[], id: unknown, input: StoryProgressInput | unknown,
): StoryQuestId[] {
  if (!storyQuestOf(id)) return Array.from(claimedSet(claimed)) as StoryQuestId[]
  if (storyQuestStatus(id, claimed, input) !== 'ready') {
    return Array.from(claimedSet(claimed)) as StoryQuestId[]
  }
  const next = Array.from(claimedSet(claimed)) as StoryQuestId[]
  next.push(id as StoryQuestId)
  return next
}

/** 全链状态表，按故事拓扑序。供 UI 一次渲染整条链 */
export function storyStatesFor(
  claimed: readonly unknown[], input: StoryProgressInput | unknown,
): StoryQuestState[] {
  return storyChainOrder().map((id) => storyStatusOf(id, claimed, input))
}
