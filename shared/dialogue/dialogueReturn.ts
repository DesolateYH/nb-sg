/**
 * NPC 回访台词 —— 离开一段时间后回来，NPC 的话随间隔变。
 *
 * 离开时长（tick）外部传入；纯数据、不进协议存档。门槛与台词 demo 自创。
 */
import { NPCS } from '../npc'

export type ReturnBand = 'short' | 'mid' | 'long'

export const returnPeriods: readonly { band: ReturnBand; max: number }[] = [
  { band: 'short', max: 250 },
  { band: 'mid', max: 2500 },
  { band: 'long', max: Infinity },
] as const

export const RETURN_LINES: Record<string, Record<ReturnBand, string>> = {
  huolang: {
    short: '刚走就回来，落东西了？',
    mid: '好些天没见，货又到了一批。',
    long: '哟，还以为你不回来了。这阵子可忙坏我了。',
  },
  tiejiang: {
    short: '又来了？',
    mid: '有阵子没见，炉子换了新的。',
    long: '你这一走够久的。我还以为你再不来了。',
  },
  xuanshangpai: {
    short: '这就回来啦？',
    mid: '告示换过两轮了，你看看。',
    long: '好久不见！外头那些活儿，你还接不接？',
  },
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(RETURN_LINES, id)

const isBand = (v: unknown): v is ReturnBand =>
  typeof v === 'string' && (v === 'short' || v === 'mid' || v === 'long')

/** 离开时长落在哪档；非有限 / 负 / 小数退到最短档 */
export function bandOfAbsence(ticks: number): ReturnBand {
  if (!Number.isFinite(ticks) || ticks < 0 || !Number.isInteger(ticks)) return 'short'
  for (const p of returnPeriods) if (ticks <= p.max) return p.band
  return 'long'
}

/** 按档取回访台词，未知 id / 档给空串 */
export function returnLineOf(id: unknown, band: unknown): string {
  if (!isNpc(id) || !isBand(band)) return ''
  return RETURN_LINES[id][band]
}

/** 按离开时长取回访台词 */
export function returnByAbsence(id: unknown, ticks: number): string {
  if (!isNpc(id)) return ''
  return returnLineOf(id, bandOfAbsence(ticks))
}

/** 是否是「离开很久」的回访 */
export function isLongAbsence(ticks: number): boolean {
  return bandOfAbsence(ticks) === 'long'
}
