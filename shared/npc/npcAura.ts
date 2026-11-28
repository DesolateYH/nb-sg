/**
 * NPC 气场 —— 声望越高，旁人越觉得此人不好惹，纯数据。
 *
 * ⚠ 档位与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface AuraTier {
  id: string
  min: number
}

export interface Aura {
  text: string
  score: number
}

export const AURA_TIERS: readonly AuraTier[] = [
  { id: 'calm', min: 0 },
  { id: 'firm', min: 50 },
  { id: 'press', min: 80 },
] as const

export const AURAS: Record<string, Record<string, Aura>> = {
  huolang: {
    calm: { text: '只是个和气货郎', score: 0 },
    firm: { text: '眼神里有了主意', score: 2 },
    press: { text: '开口便压人一头', score: 4 },
  },
  tiejiang: {
    calm: { text: '炉边沉默的匠人', score: 1 },
    firm: { text: '锤声都带着分量', score: 3 },
    press: { text: '一站出来炉火都矮三分', score: 5 },
  },
  xuanshangpai: {
    calm: { text: '絮叨的老人', score: 0 },
    firm: { text: '话里有话', score: 2 },
    press: { text: '不怒而人自肃', score: 4 },
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (rep: number): number =>
  Number.isFinite(rep) && rep >= 0 && Number.isInteger(rep) ? rep : 0

const tierFor = (rep: number): string => {
  const r = clean(rep)
  let id = AURA_TIERS[0].id
  for (const t of AURA_TIERS) if (r >= t.min) id = t.id
  return id
}

/** 当前气场（副本），未知给 null */
export function auraOf(id: unknown, rep: number): Aura | null {
  if (!isNpc(id) || !AURAS[id]) return null
  const table = AURAS[id]
  const tier = tierFor(rep)
  return Object.prototype.hasOwnProperty.call(table, tier) ? { ...table[tier] } : null
}

/** 气场档列表 */
export function auraTiers(): AuraTier[] {
  return AURA_TIERS.map((t) => ({ ...t }))
}

/** 气场分值，未知给 0 */
export function auraScore(id: unknown, rep: number): number {
  const a = auraOf(id, rep)
  return a ? a.score : 0
}

/** 是否压迫感强（score >=3） */
export function isIntimidating(id: unknown, rep: number): boolean {
  return auraScore(id, rep) >= 3
}

/** 一行可读，未知给空串 */
export function auraLine(id: unknown, rep: number): string {
  const a = auraOf(id, rep)
  return a ? `${id}：${a.text}` : ''
}
