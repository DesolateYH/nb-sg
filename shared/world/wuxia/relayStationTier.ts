/**
 *  relay 驿分档 —— 从既有静态表（驿站）现算的纯数据只读模块。
 * 两端现算同值，不进协议、不进存档、不新增 id union。
 * ⚠ 展示用的名称 / 分类 / 文案均由既有表派生或 demo 自创，非官方数据。
 * 外部输入一律守门（typeof / hasOwnProperty / Number.isFinite / 取模折正）。
 */
import { WAYSTATIONS } from '../../waystation'

const NUMS: number[] = WAYSTATIONS
  .map((r) => (r.fee) as number)
  .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))

const MIN: number = NUMS.length ? Math.min(...NUMS) : 0
const MAX: number = NUMS.length ? Math.max(...NUMS) : MIN

export function bandBounds(): { min: number; max: number } { return { min: MIN, max: MAX } }

export type Band = 'low' | 'mid' | 'high'

export function bandOf(value: unknown): Band {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'low'
  const span = MAX - MIN
  if (!Number.isFinite(span) || span <= 0) return 'mid'
  const t = (value - MIN) / span
  if (!Number.isFinite(t)) return 'low'
  if (t < 1 / 3) return 'low'
  if (t < 2 / 3) return 'mid'
  return 'high'
}

export function bandLabel(value: unknown): string {
  const b = bandOf(value)
  return b === 'low' ? '寻常' : b === 'mid' ? '进阶' : '上乘'
}

export function inBand(value: unknown, band: unknown): boolean {
  if (typeof band !== 'string') return false
  return bandOf(value) === band
}
