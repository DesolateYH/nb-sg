/**
 * 主线阶段奖励的派生与汇总。纯函数；不进协议/存档。
 *
 * 奖励不写一个字进存档：领了哪些任务由状态机的 claimed 集合表达，
 * 五铢/经验本身走已有的赏钱与经验通道，这里只负责「这一章一共给了多少」
 * 「木牌上那行字怎么写」——和 bountyRewardText 同一套论证。
 *
 * ⚠ 数值全是 demo 自创，量级照一趟悬赏约 100 五铢 / 80 经验往下压，
 * 主线是引导，不能取代打怪与悬赏本身。
 */

import { ITEMS } from './items'
import { STORY_QUESTS, storyQuestOf, type StoryReward } from './storyQuest'

/** 奖励合法性：五铢与经验必须非负有限数，item（若有）必须是真道具 id */
function validReward(r: unknown): r is StoryReward {
  if (!r || typeof r !== 'object') return false
  const x = r as Partial<StoryReward>
  if (!Number.isFinite(x.wuzhu) || (x.wuzhu ?? -1) < 0) return false
  if (!Number.isFinite(x.exp) || (x.exp ?? -1) < 0) return false
  if (x.item !== undefined && (typeof x.item !== 'string' || x.item.length === 0)) return false
  return true
}

/** 按任务 id 取奖励。未知 id / 坏奖励返回 null。返回的是副本，不暴露内部表 */
export function storyRewardOf(id: unknown): StoryReward | null {
  const def = storyQuestOf(id)
  if (!def || !validReward(def.reward)) return null
  const r = def.reward
  return r.item === undefined
    ? { wuzhu: Math.floor(r.wuzhu), exp: Math.floor(r.exp) }
    : { wuzhu: Math.floor(r.wuzhu), exp: Math.floor(r.exp), item: r.item }
}

/** 奖励那一行文案。坏 def 返回空串——不能把 NaN 画成「NaN 五铢」 */
export function storyRewardTextOf(reward: unknown): string {
  if (!validReward(reward)) return ''
  const r = reward as StoryReward
  const base = `${Math.floor(r.wuzhu)} 五铢 · ${Math.floor(r.exp)} 经验`
  if (r.item === undefined) return base
  // ITEMS 的键是 ItemId 联合类型；id 是外部输入时用 Record<string, ...> 看一眼，
  // 只认自有属性，查不到的道具名就当没有这件赠品，不把整行奖励吞掉
  const table = ITEMS as Record<string, { name?: string } | undefined>
  const name = Object.prototype.hasOwnProperty.call(table, r.item)
    ? (table[r.item]?.name ?? '') : ''
  return name ? `${base} · ${name}` : base
}

export function storyRewardText(id: unknown): string {
  const r = storyRewardOf(id)
  return r === null ? '' : storyRewardTextOf(r)
}

export interface StoryRewardTotal {
  wuzhu: number
  exp: number
  items: string[]
}

/** 已领奖任务的累计奖励。重复 id 只算一次，未知 id 忽略，坏输入归零 */
export function storyTotalRewards(claimed: readonly unknown[]): StoryRewardTotal {
  const seen = new Set(
    Array.isArray(claimed) ? claimed.filter((v): v is string => typeof v === 'string') : [],
  )
  const out: StoryRewardTotal = { wuzhu: 0, exp: 0, items: [] }
  for (const id of seen) {
    const r = storyRewardOf(id)
    if (!r) continue
    out.wuzhu += r.wuzhu
    out.exp += r.exp
    if (r.item !== undefined) out.items.push(r.item)
  }
  return out
}

/** 某章的小计。未知章节/坏输入归零 */
export function storyChapterReward(chapter: unknown): { wuzhu: number; exp: number } {
  if (typeof chapter !== 'string') return { wuzhu: 0, exp: 0 }
  let wuzhu = 0
  let exp = 0
  for (const q of STORY_QUESTS) {
    if (q.chapter !== chapter) continue
    wuzhu += q.reward.wuzhu
    exp += q.reward.exp
  }
  return { wuzhu, exp }
}
