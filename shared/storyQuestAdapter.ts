/**
 * 主线进度输入与既有通道的桥。纯函数；不进协议/存档。
 *
 * 成就通道（AchieveInput：等级 + 战绩四项 + 踏勘过的驿站）本来就包含了
 * 主线四类目标里两类的判据（kill 的总击杀兜底、explore 的驿站），
 * 这里把它直接转成 StoryProgressInput，不另造一份状态。
 * 剩下两类（逐怪击杀、背包数量、对话过的 NPC）客户端现成有，但只在内存，
 * 通过 channels 叠加进来——要真入存档就得动 schema，见 DEFERRED.md。
 *
 * 引导组合也复用既有通道：主线全通后直接把 chainHint 的结果交回去，
 * 「做完了继续干嘛」这句话只在一处维护。
 */

import type { AchieveInput } from './achievement'
import { chainHint } from './questGuide'
import { storyHint } from './storyQuestGuide'
import type { StoryProgressInput } from './storyQuestProgress'

/** 与 achievement.ts 的 validInput 同口径；坏输入返回 null */
function validAchieve(v: unknown): v is AchieveInput {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (!Number.isFinite(o.level)) return false
  if (!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) return false
  const s = o.stats as Record<string, unknown>
  for (const k of ['kills', 'elites', 'deaths', 'bounties'] as const) {
    if (!Number.isFinite(s[k])) return false
  }
  if (!Array.isArray(o.visited) && o.visited !== undefined) return false
  return true
}

export interface StoryChannels {
  kills?: Readonly<Record<string, number>>
  items?: Readonly<Record<string, number>>
  talked?: readonly unknown[]
}

function isCountMap(v: unknown): v is Readonly<Record<string, number>> {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}

/** AchieveInput → 主线进度输入。坏输入不造半张表 */
export function storyInputFromAchieve(v: unknown): StoryProgressInput | null {
  if (!validAchieve(v)) return null
  return { level: v.level, stats: v.stats, visited: v.visited ?? [] }
}

/** 在成就通道之上叠加内存通道。坏通道按没给处理 */
export function storyInputWithChannels(
  v: unknown, channels: StoryChannels | unknown,
): StoryProgressInput | null {
  const base = storyInputFromAchieve(v)
  if (!base) return null
  if (!channels || typeof channels !== 'object') return base
  const c = channels as Partial<StoryChannels>
  const out: StoryProgressInput = { ...base }
  if (isCountMap(c.kills)) out.kills = c.kills
  if (isCountMap(c.items)) out.items = c.items
  if (Array.isArray(c.talked)) out.talked = c.talked
  return out
}

/** 主线优先；全通后用既有 chainHint 兜底 */
export function storyGuideCombined(claimed: readonly unknown[], v: unknown): string {
  const hint = storyHint(claimed, storyInputFromAchieve(v))
  // 主线没做完时只报主线；全通后原样交回既有引导（坏输入也是它的原样结果）
  return hint || chainHint(validAchieve(v) ? v : null)
}
