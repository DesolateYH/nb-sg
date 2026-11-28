/**
 * 门派摊派 —— 按在门派里的身份等级交钱换声望，纯数据。
 *
 * ⚠ 金额与回报 demo 自创。不进协议存档，两端现算同值。
 */
import { SECTS } from '../npc/npcSect'

export interface Levy {
  cost: number
  rep: number
}

export const LEVY_TABLE: Record<string, Record<string, Levy>> = {
  '行商': { outer: { cost: 20, rep: 2 }, inner: { cost: 50, rep: 5 }, core: { cost: 100, rep: 12 } },
  '铸剑一脉': { outer: { cost: 30, rep: 3 }, inner: { cost: 80, rep: 8 }, core: { cost: 150, rep: 18 } },
  '守陵人之后': { outer: { cost: 15, rep: 2 }, inner: { cost: 40, rep: 5 }, core: { cost: 90, rep: 11 } },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string =>
  typeof v === 'string' && SECT_IDS.has(v) && Object.prototype.hasOwnProperty.call(LEVY_TABLE, v)

const find = (sect: unknown, rank: unknown): Levy | null => {
  if (!isSect(sect) || typeof rank !== 'string') return null
  const table = LEVY_TABLE[sect]
  if (!Object.prototype.hasOwnProperty.call(table, rank)) return null
  return { ...table[rank] }
}

/** 身份等级列表 */
export function levyRanks(sect: unknown): string[] {
  if (!isSect(sect)) return []
  return Object.keys(LEVY_TABLE[sect])
}

/** 应交金额，未知给 0 */
export function levyOf(sect: unknown, rank: unknown): number {
  const levy = find(sect, rank)
  return levy ? levy.cost : 0
}

/** 交摊派后的声望回报，未知给 0 */
export function levyReward(sect: unknown, rank: unknown): number {
  const levy = find(sect, rank)
  return levy ? levy.rep : 0
}

/** 钱是否够交摊派 */
export function canPayLevy(sect: unknown, rank: unknown, wuzhu: number): boolean {
  const cost = levyOf(sect, rank)
  return cost > 0 && Number.isFinite(wuzhu) && wuzhu >= cost && Number.isInteger(wuzhu)
}

/** 一行可读，未知给空串 */
export function levyLine(sect: unknown, rank: unknown): string {
  const levy = find(sect, rank)
  return levy ? `${sect}·${rank}：交 ${levy.cost} 五铢，得声望 ${levy.rep}` : ''
}
