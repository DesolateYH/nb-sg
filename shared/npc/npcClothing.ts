/**
 * NPC 衣着 —— 四季换装的文字与色号，纯数据。
 *
 * ⚠ 衣着与色号 demo 自创。不进协议存档。
 */
import { SEASONS } from '../behavior/seasonMigration'
import { NPC_PROFILES } from './npcIdentity'

export interface Clothing {
  text: string
  color: number
}

const SEASON_IDS = new Set<string>(SEASONS.map((s) => s.id))

export const CLOTHINGS: Record<string, Record<string, Clothing>> = {
  huolang: {
    spring: { text: '薄布长衫', color: 0x88aa66 },
    summer: { text: '短褐挽袖', color: 0xddcc88 },
    autumn: { text: '夹袄', color: 0xaa7744 },
    winter: { text: '厚棉袍', color: 0x665544 },
  },
  tiejiang: {
    spring: { text: '皮护腕', color: 0x774433 },
    summer: { text: '光膀子围裙', color: 0x996644 },
    autumn: { text: '加衬围裙', color: 0x885533 },
    winter: { text: '羊皮袄', color: 0x554433 },
  },
  xuanshangpai: {
    spring: { text: '旧青衫', color: 0x668899 },
    summer: { text: '细葛长袍', color: 0x99bbcc },
    autumn: { text: '夹衫', color: 0x778899 },
    winter: { text: '棉袍加披风', color: 0x445566 },
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, season: unknown): Clothing | null => {
  if (!isNpc(id) || typeof season !== 'string' || !SEASON_IDS.has(season)) return null
  const table = CLOTHINGS[id]
  return table && Object.prototype.hasOwnProperty.call(table, season)
    ? { ...table[season] } : null
}

/** 衣着文字，未知给空串 */
export function clothingOf(id: unknown, season: unknown): string {
  const c = find(id, season)
  return c ? c.text : ''
}

/** 衣着色号，未知给 0 */
export function clothingColor(id: unknown, season: unknown): number {
  const c = find(id, season)
  return c ? c.color : 0
}

/** 是否真实季节 */
export function isSeasonal(id: unknown, season: unknown): boolean {
  return find(id, season) !== null
}

/** 该 NPC 衣着覆盖的季节 */
export function clothingSeasons(id: unknown): string[] {
  if (!isNpc(id) || !CLOTHINGS[id]) return []
  return SEASONS.map((s) => s.id).filter((s) => Object.prototype.hasOwnProperty.call(CLOTHINGS[id], s))
}

/** 一行可读，未知给空串 */
export function clothingLine(id: unknown, season: unknown): string {
  const c = find(id, season)
  return c ? `${id}${season}穿${c.text}` : ''
}
