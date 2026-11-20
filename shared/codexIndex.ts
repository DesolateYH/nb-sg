/**
 * 图鉴索引 —— 把已有的怪物 / 装备 / 采集 / 驿站数据编成一份可查询的条目表。
 *
 * 这是全新收集玩法的地基，但**没有新协议、没有新存档**：条目的名字、来源、门槛
 * 全部从 MOBS / EQUIPS / ITEMS / GATHER_NODES / WAYSTATIONS 现取，和成就、探索
 * 进度一样两端各算各的。改了源表，图鉴自动跟着变。
 *
 * ⚠ 稀有度分档、点亮门槛（need）**全是 demo 自创**：官方没有图鉴系统，
 * 这里只是给已有实体一层「稀有 / 收集」的读法。每条都标在下面。
 */
import { MOBS } from './mobs'
import { EQUIPS } from './equip'
import { ITEMS } from './items'
import { GATHER_NODES } from './gather'
import { WAYSTATIONS } from './waystation'

export type CodexCategory = 'mob' | 'equip' | 'gather' | 'landmark'
export type CodexRarity = 'common' | 'rare' | 'epic' | 'legend'

export const CODEX_CATEGORIES: readonly CodexCategory[] = ['mob', 'equip', 'gather', 'landmark']
/** 稀有度从低到高，UI 的点亮色阶直接用这个顺序 */
export const CODEX_RARITIES: readonly CodexRarity[] = ['common', 'rare', 'epic', 'legend']

export interface CodexEntry {
  /** 形如 `mob:zhuyeqing` / `equip:tiejian` / `landmark:cun`，全局唯一 */
  id: string
  category: CodexCategory
  /** 名字从既有表取，不手抄 */
  name: string
  rarity: CodexRarity
  /** 点亮门槛：怪物是累计击杀数（精英是精英击杀数），其余恒为 1（拥有 / 踏勘过） */
  need: number
  /** 既有实体 id：怪物 type / 物品 id / 驿站 id。守关精英是合成的 'elite' */
  sourceId: string
}

/**
 * 怪物点亮门槛按等级递增（demo 自创）：1/5/15/30 杀。
 * 之所以不用「每只怪各记一次击杀」，是因为 per-type 击杀数不进协议也不进存档
 * （那是 tier 4 的 schema 变更，见 DEFERRED.md）；累计击杀数是现成的。
 */
const MOB_KILL_NEED: Record<string, number> = {
  zhuyeqing: 1, xiaomihou: 5, hongdiao: 15, xiaohongzhu: 30,
}
/** 等级 → 稀有度（demo 自创）：1~2 普通 / 3~5 稀有 */
function mobRarity(level: number): CodexRarity {
  return level >= 5 ? 'rare' : 'common'
}
/** 装备等级 → 稀有度（demo 自创）：1~3 普通 / 6 稀有 / 12 史诗 */
function equipRarity(level: number): CodexRarity {
  return level >= 12 ? 'epic' : level >= 6 ? 'rare' : 'common'
}
/** 采集物稀有度按所在带（demo 自创）：越外越稀有 */
const GATHER_RARITY: Record<string, CodexRarity> = {
  zhusun: 'common', lugen: 'common', canyu: 'rare', chitiekuang: 'epic',
}
/** 地标稀有度按带（demo 自创）：村普通 / 溪谷稀有 / 古迹史诗 */
function landmarkRarity(id: string): CodexRarity {
  if (id === 'cun') return 'common'
  return id.startsWith('guji') ? 'epic' : 'rare'
}

const mobEntries: CodexEntry[] = (Object.keys(MOBS) as (keyof typeof MOBS)[]).map((type) => {
  const m = MOBS[type]
  return {
    id: `mob:${type}`, category: 'mob', name: m.name,
    rarity: mobRarity(m.level), need: MOB_KILL_NEED[type] ?? 1, sourceId: type,
  }
})
// 守关精英单列一条：它是「往外走」的成果，用精英击杀数点亮（demo 自创门槛 1）。
mobEntries.push({
  id: 'mob:elite', category: 'mob', name: '守关精英',
  rarity: 'legend', need: 1, sourceId: 'elite',
})

const equipEntries: CodexEntry[] = (Object.keys(EQUIPS) as (keyof typeof EQUIPS)[]).map((id) => {
  const def = EQUIPS[id]!
  return {
    id: `equip:${id}`, category: 'equip', name: ITEMS[id]?.name ?? id,
    rarity: equipRarity(def.level), need: 1, sourceId: id,
  }
})

/** 采集条目按 item 去重（44 处点只产 4 样东西，图鉴收的是「物产」不是「每一处」） */
const gatherItems: string[] = [...new Set(GATHER_NODES.map((n) => n.item))]
const gatherEntries: CodexEntry[] = gatherItems.map((id) => ({
  id: `gather:${id}`, category: 'gather', name: ITEMS[id as keyof typeof ITEMS]?.name ?? id,
  rarity: GATHER_RARITY[id] ?? 'common', need: 1, sourceId: id,
}))

const landmarkEntries: CodexEntry[] = WAYSTATIONS.map((w) => ({
  id: `landmark:${w.id}`, category: 'landmark', name: w.name,
  rarity: landmarkRarity(w.id), need: 1, sourceId: w.id,
}))

/** 全部条目，顺序固定：怪物 → 装备 → 采集 → 地标 */
export const CODEX_ENTRIES: readonly CodexEntry[] = [
  ...mobEntries, ...equipEntries, ...gatherEntries, ...landmarkEntries,
]
export const CODEX_TOTAL = CODEX_ENTRIES.length

const BY_ID = new Map<string, CodexEntry>(CODEX_ENTRIES.map((e) => [e.id, e]))

/** 按分类取条目。分类是外部输入，非法值返回空数组 */
export function codexEntries(category: CodexCategory): readonly CodexEntry[] {
  if (typeof category !== 'string') return []
  return CODEX_ENTRIES.filter((e) => e.category === category)
}

/** 按 id 查条目。原型链键 / 非字符串 / 未知 id 一律 null */
export function codexEntryOf(id: string): CodexEntry | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 四类各自多少条，供面板标题用 */
export function codexCountByCategory(): Record<CodexCategory, number> {
  const out = { mob: 0, equip: 0, gather: 0, landmark: 0 }
  for (const e of CODEX_ENTRIES) out[e.category] += 1
  return out
}
