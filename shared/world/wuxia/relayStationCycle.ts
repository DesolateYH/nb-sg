/**
 *  relay 驿轮换 —— 从既有静态表（驿站）现算的纯数据只读模块。
 * 两端现算同值，不进协议、不进存档、不新增 id union。
 * ⚠ 展示用的名称 / 分类 / 文案均由既有表派生或 demo 自创，非官方数据。
 * 外部输入一律守门（typeof / hasOwnProperty / Number.isFinite / 取模折正）。
 */
import { WAYSTATIONS } from '../../waystation'

export interface CycleSlot { id: string; name: string; index: number }
const _SLOTS: CycleSlot[] = WAYSTATIONS.map((r, i) => ({
  id: String(r.id),
  name: (r.name) as string,
  index: i,
}))
for (const s of _SLOTS) Object.freeze(s)
export const SLOTS: readonly CycleSlot[] = Object.freeze(_SLOTS)

export function slotCount(): number { return SLOTS.length }

export function slotIndex(id: unknown): number {
  if (typeof id !== 'string') return -1
  return SLOTS.findIndex((s) => s.id === id)
}

export function slotAt(tick: unknown): CycleSlot | null {
  if (typeof tick !== 'number' || !Number.isFinite(tick)) return null
  const n = SLOTS.length
  if (n === 0) return null
  const raw = Math.floor(tick)
  const i = ((raw % n) + n) % n
  const s = SLOTS[i]
  return s ? { ...s } : null
}

export function nextSlot(id: unknown): CycleSlot | null {
  const i = slotIndex(id)
  if (i < 0) return null
  const n = SLOTS.length
  const s = SLOTS[(i + 1) % n]
  return s ? { ...s } : null
}

export function slotName(id: unknown): string {
  const i = slotIndex(id)
  return i >= 0 ? SLOTS[i].name : ''
}
