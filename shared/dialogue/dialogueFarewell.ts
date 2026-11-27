/**
 * NPC 告别语 —— 结束对话时的话，按关系冷热分三段。
 *
 * 交谈次数外部传入；纯数据、不进协议存档。台词与门槛 demo 自创。
 */
import { NPCS } from '../npc'

export type FarewellTier = 'cold' | 'warm' | 'trusted'

export const FAREWELLS: Record<string, Record<FarewellTier, string>> = {
  huolang: {
    cold: '慢走，看中了再来。',
    warm: '走好，下回给你留新货。',
    trusted: '路上小心，有什么需要捎的只管说。',
  },
  tiejiang: {
    cold: '慢走。',
    warm: '走好，家伙用着顺手再来。',
    trusted: '慢走，你的活我记着。',
  },
  xuanshangpai: {
    cold: '慢走，别错过告示。',
    warm: '走好，外头风大。',
    trusted: '路上当心，回来再找我说话。',
  },
}

const TIERS: readonly FarewellTier[] = ['cold', 'warm', 'trusted']

const LABEL: Record<FarewellTier, string> = {
  cold: '生分', warm: '熟络', trusted: '信赖',
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(FAREWELLS, id)

const isTier = (v: unknown): v is FarewellTier =>
  typeof v === 'string' && TIERS.includes(v as FarewellTier)

/** 按阶段取告别语，未知 id / 阶段给空串 */
export function farewellOf(id: unknown, tier: unknown): string {
  if (!isNpc(id) || !isTier(tier)) return ''
  return FAREWELLS[id][tier]
}

/** 交谈次数 → 告别阶段：0-4 生分 / 5-9 熟络 / 10+ 信赖 */
export function farewellByTalks(id: unknown, talks: number): string {
  if (!isNpc(id)) return ''
  const n = Number.isSafeInteger(talks) && talks >= 0 ? talks : 0
  const tier: FarewellTier = n >= 10 ? 'trusted' : n >= 5 ? 'warm' : 'cold'
  return farewellOf(id, tier)
}

/** 一行可读，未知给空串 */
export function farewellLine(id: unknown, talks: number): string {
  if (!isNpc(id)) return ''
  const name = NPCS.find((n) => n.id === id)!.name
  return `${name}：${farewellByTalks(id, talks)}`
}

/** 阶段标签，未知给空串 */
export function farewellTag(tier: unknown): string {
  return isTier(tier) ? LABEL[tier] : ''
}
