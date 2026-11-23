/**
 * HUD 装配用的纯函数。不进协议/存档。
 *
 * 客户端只做三件事：把背包折成计数表、把「目标已达成」的任务在内存里领掉、
 * 把引导与进度行拼成一句话。领奖标记只在内存（刷新即重来），真入存档要
 * 动 schema → DEFERRED.md。所有函数坏输入都退化，不给 UI 抛异常。
 */

import { ITEMS } from './items'
import { NPCS, nearNpc } from './npc'
import { storyChapterOf, storyQuestOf, type StoryQuestId } from './storyQuest'
import { storyChainOrder } from './storyQuestGraph'
import { storyHint } from './storyQuestGuide'
import { storyQuestProgress, type StoryProgressInput } from './storyQuestProgress'
import { storyInputWithChannels, type StoryChannels } from './storyQuestAdapter'
import { storyQuestStatus } from './storyQuestState'
import { storyStatesFor } from './storyQuestState'

/** 背包槽位 → { itemId: 总数 }。只认真道具 id 与正数量 */
export function storyBagCounts(inventory: unknown): Record<string, number> {
  const out: Record<string, number> = {}
  if (!Array.isArray(inventory)) return out
  for (const slot of inventory) {
    if (!slot || typeof slot !== 'object') continue
    const s = slot as Record<string, unknown>
    const id = s.itemId
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, id)) continue
    const count = s.count
    if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) continue
    out[id] = (out[id] ?? 0) + Math.floor(count)
  }
  return out
}

/**
 * 内存自动领奖：当前 ready 的任务直接记成已领，让下一步引导接上。
 * 返回新数组，不就地改入参；重复调用幂等。
 * 客户端不弹「领奖」按钮——demo 的主线是引导，不是第二套交互流程。
 */
export function storyAutoClaim(
  claimed: readonly unknown[], input: StoryProgressInput | unknown,
): StoryQuestId[] {
  const seen = new Set(
    Array.isArray(claimed) ? claimed.filter((v): v is string => typeof v === 'string') : [],
  )
  const out = Array.from(seen) as StoryQuestId[]
  for (const id of storyChainOrder()) {
    if (seen.has(id)) continue
    if (storyQuestStatus(id, out, input) === 'ready') out.push(id)
  }
  return out
}

/**
 * 对话目标通道：走到 NPC 跟前就算「说过话」。
 *
 * 「和谁说过话」没有存档字段（入存档要 schema，tier 4 → DEFERRED.md），
 * 但 NPC 就在那儿、玩家的位置每帧都有——用「在 NPC_RANGE 内」这个正在发生的
 * 状态代替一次性的按键记录，和引导「按已经做到的状态推进」同一条论证。
 * 返回新数组，不就地改入参；坏坐标/坏输入只返回净化后的副本。
 */
export function storyTalkedNearby(
  x: unknown, y: unknown, talked: readonly unknown[],
): string[] {
  const seen = Array.isArray(talked)
    ? talked.filter((v): v is string => typeof v === 'string')
    : []
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) {
    return seen
  }
  const out = [...seen]
  for (const npc of NPCS) {
    if (!nearNpc(npc, x, y)) continue
    if (!out.includes(npc.id)) out.push(npc.id)
  }
  return out
}

/** 有主线给主线，没有给空串——由调用方决定拿哪句旧引导兜底 */
export function storyHudGuide(
  claimed: readonly unknown[], achieve: unknown, channels: StoryChannels | unknown,
): string {
  return storyHint(claimed, storyInputWithChannels(achieve, channels))
}

/** HUD 进度行：章节 · 标题 · got/need；全通给固定收尾 */
export function storyHudProgressText(
  claimed: readonly unknown[], achieve: unknown, channels: StoryChannels | unknown,
): string {
  const input = storyInputWithChannels(achieve, channels)
  const rows = storyStatesFor(claimed, input)
  const next = rows.find((r) => r.id !== null && r.status !== 'done')
  if (!next || next.id === null) return '主线全通'
  const def = storyQuestOf(next.id)!
  const chapter = storyChapterOf(def.chapter)
  const p = storyQuestProgress(def.id, input)
  return `主线${chapter ? `·${chapter.name}` : ''} ${def.title} ${p.got}/${p.need}`
}
