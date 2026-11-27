/**
 * NPC 季节迁徙 —— 四季各一去处，由 tick 现算；不改变实际位置。
 *
 * ⚠ 每季 20000 tick 与去处 demo 自创（官方无季节迁徙数据）。
 * 纯叙事、不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Season {
  id: string
  label: string
}

export interface Migration {
  place: string
  text: string
}

export const SEASONS: readonly Season[] = [
  { id: 'spring', label: '春' },
  { id: 'summer', label: '夏' },
  { id: 'autumn', label: '秋' },
  { id: 'winter', label: '冬' },
] as const

/** 每季 tick 数 demo 自创 */
export const SEASON_TICKS = 20000
const YEAR = SEASON_TICKS * SEASONS.length

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

const SEASON_INDEX = (tick: number): number =>
  Math.floor((safeTick(tick) % YEAR) / SEASON_TICKS)

/** 第几个季节 */
export function seasonOf(tick: number): string {
  return SEASONS[SEASON_INDEX(tick)].id
}

/** 一年 tick 数；未知 NPC 给 0 */
export function seasonLength(id: unknown): number {
  return isNpc(id) ? YEAR : 0
}

/** 每季去处（home 表示常驻在摊上） */
const PLACES: Record<string, readonly string[]> = {
  huolang: ['常驻', '溪谷', '常驻', '中心村'],
  tiejiang: ['常驻', '赤铁崖', '常驻', '炉边'],
  xuanshangpai: ['常驻', '听溪亭', '碑林', '常驻'],
}

const TEXT: Record<string, string> = {
  '常驻': '照旧守着摊位。',
  '溪谷': '趁暖去溪谷进货。',
  '中心村': '天冷回村里歇着。',
  '赤铁崖': '上崖面看矿。',
  '炉边': '守着炉火过冬。',
  '听溪亭': '去亭子里躲暑气。',
  '碑林': '入秋去碑林抄字。',
}

/** 该 NPC 在某 tick 的迁徙去处，未知给 null */
export function migrationOf(id: unknown, tick: number): Migration | null {
  if (!isNpc(id)) return null
  const places = PLACES[id]
  if (!places) return null
  const place = places[SEASON_INDEX(tick)]
  return { place, text: TEXT[place] ?? `去了${place}。` }
}

/** 是否离开常驻摊位 */
export function isMigrating(id: unknown, tick: number): boolean {
  const m = migrationOf(id, tick)
  return m !== null && m.place !== '常驻'
}

/** 一行可读，未知给空串 */
export function seasonLine(id: unknown, tick: number): string {
  const m = migrationOf(id, tick)
  if (!m) return ''
  const season = SEASONS[SEASON_INDEX(tick)]
  return `${season.label}：${m.place}，${m.text}`
}
