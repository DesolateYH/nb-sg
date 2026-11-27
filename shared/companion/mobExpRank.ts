/**
 * 刷怪性价比：按「经验 ÷ 击杀耗时」排序当前等级段可打的怪。
 * 怪表来自 MOBS；⚠ 排序口径 demo 自创。
 */
import { MOBS } from '../mobs'
import type { MobType } from '../types'

export interface MobExpRow { type: MobType; name: string; expPerSec: number }

/** 坏 dps / 坏等级返回空；limit 夹到 1..31 */
export function mobExpRank(dps: unknown, level: unknown, limit: unknown): MobExpRow[] {
  if (typeof dps !== 'number' || !Number.isFinite(dps) || dps <= 0) return []
  if (typeof level !== 'number' || !Number.isFinite(level)) return []
  if (Number.isSafeInteger(limit) && (limit as number) <= 0) return []
  const n = Number.isSafeInteger(limit) ? Math.min(31, limit as number) : 5
  const lv = Math.max(1, Math.floor(level))
  const rows: MobExpRow[] = []
  for (const m of Object.values(MOBS)) {
    if (m.level > lv) continue
    const expPerSec = m.exp / (m.maxHp / dps)
    if (Number.isFinite(expPerSec) && expPerSec > 0) rows.push({ type: m.type, name: m.name, expPerSec })
  }
  rows.sort((a, b) => b.expPerSec - a.expPerSec || a.type.localeCompare(b.type))
  return rows.slice(0, n)
}
