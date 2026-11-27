/**
 * NPC 身份档案 —— 三名村 NPC 的门派 / 籍贯 / 性格 / 年龄 / 特质。
 *
 * 为什么要做：`shared/npc.ts` 只给了名字、头衔与价目表，NPC 是「功能摊位」而不是
 * 「人」。身份档案给每人补上门派、籍贯、性格、年龄与三两条特质，让货郎、铁匠、
 * 告示牌老人从三个会互动的摊位变成三个有来历的江湖人。名字从 NPCS 现取，不另抄
 * 一份；纯数据，不进协议、不进存档，两端现算同值。
 *
 * ⚠ 门派 / 籍贯 / 性格 / 年龄 / 特质全部是 demo 自创（官方 NPC 名录未考据完，
 * 知识库只讲形态不作数值出处）。
 */
import { NPCS, type NpcDef } from '../npc'

export interface NpcProfile {
  id: string
  /** 名字，从 NPCS 现取 */
  name: string
  /** 门派 / 出身行当 */
  sect: string
  /** 籍贯 */
  origin: string
  /** 性格 */
  temperament: string
  /** 年龄，整数岁 */
  age: number
  /** 特质标签 */
  traits: readonly string[]
}

interface ProfileSeed {
  sect: string
  origin: string
  temperament: string
  age: number
  traits: readonly string[]
}

const SEEDS: Record<string, ProfileSeed> = {
  huolang: {
    sect: '行商',
    origin: '巴郡',
    temperament: '精明爽朗',
    age: 42,
    traits: ['记性好', '嘴甜', '识路'],
  },
  tiejiang: {
    sect: '铸剑一脉',
    origin: '乱石岗',
    temperament: '沉稳寡言',
    age: 55,
    traits: ['力气大', '识矿', '念旧'],
  },
  xuanshangpai: {
    sect: '守陵人之后',
    origin: '残碑林',
    temperament: '絮叨热心',
    age: 63,
    traits: ['识字', '爱管闲事', '胆小'],
  },
}

const byDef = (npc: NpcDef): NpcProfile => {
  const seed = Object.prototype.hasOwnProperty.call(SEEDS, npc.id)
    ? SEEDS[npc.id]
    : { sect: '', origin: '', temperament: '', age: 0, traits: [] as string[] }
  return {
    id: npc.id,
    name: npc.name,
    sect: seed.sect,
    origin: seed.origin,
    temperament: seed.temperament,
    age: seed.age,
    traits: seed.traits.slice(),
  }
}

export const NPC_PROFILES: readonly NpcProfile[] = NPCS.map(byDef)

const BY_ID = new Map<string, NpcProfile>(NPC_PROFILES.map((p) => [p.id, p]))

const isNpcId = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(SEEDS, id)

const copy = (p: NpcProfile): NpcProfile => ({ ...p, traits: p.traits.slice() })

/** 按 id 取档案。未知 id / 原型链键 / 非字符串返回 null；返回副本，改它不污染全局 */
export function profileOf(id: unknown): NpcProfile | null {
  if (!isNpcId(id)) return null
  const row = BY_ID.get(id)
  return row ? copy(row) : null
}

/** 特质条数。未知 id 给 0 */
export function traitCount(id: unknown): number {
  const p = profileOf(id)
  return p ? p.traits.length : 0
}

/** 是否带某条特质。trait 必须是字符串且档案真实存在 */
export function hasTrait(id: unknown, trait: unknown): boolean {
  if (typeof trait !== 'string') return false
  const p = profileOf(id)
  return p ? p.traits.includes(trait) : false
}

/** 年龄最大的那名 NPC。档案表非空，必有结果 */
export function oldestNpc(): NpcProfile {
  let best = NPC_PROFILES[0]
  for (const row of NPC_PROFILES) if (row.age > best.age) best = row
  return copy(best)
}

/** 一眼读数的一行：「姓名，籍贯人， age 岁，temperament」。未知 id 给空串 */
export function profileSummary(id: unknown): string {
  const p = profileOf(id)
  if (!p) return ''
  return `${p.name}，${p.origin}人，${p.age} 岁，${p.temperament}。`
}
