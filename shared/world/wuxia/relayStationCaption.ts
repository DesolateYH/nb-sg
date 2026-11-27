/**
 *  relay 驿文案 —— 从既有静态表（驿站）现算的纯数据只读模块。
 * 两端现算同值，不进协议、不进存档、不新增 id union。
 * ⚠ 展示用的名称 / 分类 / 文案均由既有表派生或 demo 自创，非官方数据。
 * 外部输入一律守门（typeof / hasOwnProperty / Number.isFinite / 取模折正）。
 */
import { WAYSTATIONS } from '../../waystation'

export interface CaptionRow { id: string; name: string; cat: string; num: number }
const _ROWS: CaptionRow[] = WAYSTATIONS.map((r) => ({
  id: String(r.id),
  name: (r.name) as string,
  cat: String(r.name),
  num: (r.fee) as number,
}))
for (const r of _ROWS) Object.freeze(r)
export const CAPTIONS: readonly CaptionRow[] = Object.freeze(_ROWS)

export function nameOf(id: unknown): string {
  if (typeof id !== 'string') return ''
  const found = CAPTIONS.find((r) => r.id === id)
  return found ? found.name : ''
}

export function detailOf(id: unknown): string {
  if (typeof id !== 'string') return ''
  const found = CAPTIONS.find((r) => r.id === id)
  if (!found) return ''
  const num = Number.isFinite(found.num) ? found.num : 0
  return found.name + '·' + found.cat + '（' + num + '）'
}

export function listCaptions(): string[] {
  return CAPTIONS.map((r) => detailOf(r.id))
}

export function searchCaptions(query: unknown): CaptionRow[] {
  if (typeof query !== 'string') return []
  const q = query.trim().toLowerCase()
  if (!q) return []
  return CAPTIONS.filter((r) => r.name.toLowerCase().includes(q) || r.cat.toLowerCase().includes(q))
    .map((r) => ({ ...r }))
}
