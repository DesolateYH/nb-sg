/**
 *  relay 驿索引 —— 从既有静态表（驿站）现算的纯数据只读模块。
 * 两端现算同值，不进协议、不进存档、不新增 id union。
 * ⚠ 展示用的名称 / 分类 / 文案均由既有表派生或 demo 自创，非官方数据。
 * 外部输入一律守门（typeof / hasOwnProperty / Number.isFinite / 取模折正）。
 */
import { WAYSTATIONS } from '../../waystation'

export interface IdxRow { id: string; name: string; num: number; cat: string }
const _ROWS: IdxRow[] = WAYSTATIONS.map((r) => ({
  id: String(r.id),
  name: (r.name) as string,
  num: (r.fee) as number,
  cat: String(r.name),
}))
for (const row of _ROWS) Object.freeze(row)
/** 只读索引，冻结到元素 */
export const ROWS: readonly IdxRow[] = Object.freeze(_ROWS)

export function rowOf(id: unknown): IdxRow | null {
  if (typeof id !== 'string') return null
  const found = ROWS.find((r) => r.id === id)
  return found ? { ...found } : null
}

export function hasRow(id: unknown): boolean {
  if (typeof id !== 'string') return false
  return ROWS.some((r) => r.id === id)
}

export function rowsByCat(cat: unknown): IdxRow[] {
  if (typeof cat !== 'string') return []
  return ROWS.filter((r) => r.cat === cat).map((r) => ({ ...r }))
}

export function numOf(id: unknown): number {
  const row = rowOf(id)
  return row && Number.isFinite(row.num) ? row.num : 0
}

export function topByNum(limit: unknown): IdxRow[] {
  const n = typeof limit === 'number' && Number.isFinite(limit)
    ? Math.max(0, Math.floor(limit)) : 0
  return [...ROWS]
    .sort((a, b) => (Number.isFinite(b.num) ? b.num : 0) - (Number.isFinite(a.num) ? a.num : 0))
    .slice(0, n).map((r) => ({ ...r }))
}
