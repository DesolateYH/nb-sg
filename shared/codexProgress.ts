/**
 * 图鉴收集进度 —— 从玩家已经有的数据现算「点亮了几条」。
 *
 * 输入全部来自 SelfNet 已有的字段（level / stats / inventory / equipped / visited），
 * 不新增协议、不新增存档：和成就、探索进度同一套纯派生论证。换台机器重登照样算
 * 得出来，服务端不需要记「你什么时候点亮的」。
 *
 * ⚠ 点亮口径是 demo 自创：怪物按累计击杀阈值（因为 per-type 击杀数不进协议），
 * 装备/采集按持有，地标按踏勘。真要按「每只怪各记一次」需要新字段，见 DEFERRED.md。
 */
import {
  CODEX_ENTRIES, CODEX_CATEGORIES, CODEX_RARITIES,
  type CodexCategory, type CodexRarity, type CodexEntry,
} from './codexIndex'
import type { Stats } from './stats'
import type { Equipped } from './equip'
import type { InventorySlot } from './types'

export interface CodexInput {
  level: number
  stats: Stats
  inventory: InventorySlot[]
  equipped: Equipped
  visited: readonly string[]
}

export interface CodexProgress {
  lit: number
  total: number
  /** 0..100 取整 */
  percent: number
  litIds: string[]
  byCategory: Record<CodexCategory, { lit: number; total: number }>
  byRarity: Record<CodexRarity, { lit: number; total: number }>
}

/** 外部输入（存档/协议/客户端拼装）先收窄，坏值一律当全灭，不抛错也不造出假进度 */
function validInput(v: unknown): v is CodexInput {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false
  const o = v as Record<string, unknown>
  if (!Number.isFinite(o.level)) return false
  if (!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) return false
  const s = o.stats as Record<string, unknown>
  if (!Number.isFinite(s.kills) || !Number.isFinite(s.elites)) return false
  if (!Array.isArray(o.inventory)) return false
  if (!o.equipped || typeof o.equipped !== 'object' || Array.isArray(o.equipped)) return false
  if (!Array.isArray(o.visited)) return false
  return true
}

/** 持有物的 id 集合：背包里数量为正的，加上身上穿的。坏槽位一律跳过 */
function ownedIds(v: CodexInput): Set<string> {
  const owned = new Set<string>()
  for (const slot of v.inventory) {
    if (!slot || typeof slot !== 'object') continue
    if (typeof slot.itemId !== 'string') continue
    if (!Number.isFinite(slot.count) || slot.count <= 0) continue
    owned.add(slot.itemId)
  }
  const eq = v.equipped as Record<string, unknown>
  for (const id of Object.values(eq)) {
    if (typeof id === 'string') owned.add(id)
  }
  return owned
}

/** 一条图鉴是否已点亮 */
export function codexEntryLit(e: CodexEntry, v: CodexInput, owned: Set<string>, seen: Set<string>): boolean {
  if (e.category === 'mob') {
    const n = e.sourceId === 'elite' ? v.stats.elites : v.stats.kills
    return Number.isFinite(n) && n >= e.need
  }
  if (e.category === 'landmark') return seen.has(e.sourceId)
  return owned.has(e.sourceId)
}

/** 算一份完整进度。坏输入返回「全未点亮」的完整结构，总数仍然正确 */
export function codexProgress(input: CodexInput | null | undefined): CodexProgress {
  const ok = validInput(input)
  const v = ok ? input as CodexInput : null
  const owned = v ? ownedIds(v) : new Set<string>()
  const seen = new Set<string>(
    v ? (v.visited as readonly unknown[]).filter((x): x is string => typeof x === 'string') : [],
  )
  const byCategory = {} as Record<CodexCategory, { lit: number; total: number }>
  for (const c of CODEX_CATEGORIES) byCategory[c] = { lit: 0, total: 0 }
  const byRarity = {} as Record<CodexRarity, { lit: number; total: number }>
  for (const r of CODEX_RARITIES) byRarity[r] = { lit: 0, total: 0 }
  const litIds: string[] = []
  for (const e of CODEX_ENTRIES) {
    byCategory[e.category].total += 1
    byRarity[e.rarity].total += 1
    if (v && codexEntryLit(e, v, owned, seen)) {
      litIds.push(e.id)
      byCategory[e.category].lit += 1
      byRarity[e.rarity].lit += 1
    }
  }
  const total = CODEX_ENTRIES.length
  return {
    lit: litIds.length, total,
    percent: total === 0 ? 0 : Math.round((litIds.length / total) * 100),
    litIds, byCategory, byRarity,
  }
}
