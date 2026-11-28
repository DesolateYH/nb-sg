/**
 * NPC 信任门槛 —— 信任够了才解锁的话题/秘密，纯数据。
 *
 * ⚠ 门槛与条目 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Gate {
  id: string
  minTrust: number
  label: string
}

export const GATES: Record<string, Gate[]> = {
  huolang: [
    { id: 'goodprice', minTrust: 10, label: '给你留好货' },
    { id: 'road', minTrust: 25, label: '讲谷外的路' },
  ],
  tiejiang: [
    { id: 'ore', minTrust: 12, label: '教你看矿' },
    { id: 'oldroad', minTrust: 30, label: '说旧道的事' },
  ],
  xuanshangpai: [
    { id: 'board', minTrust: 8, label: '让你抄告示' },
    { id: 'stele', minTrust: 28, label: '讲碑上的字' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : -1
const copy = (g: Gate): Gate => ({ ...g })

/** 门槛列表（深副本），未知给 null */
export function gateOf(id: unknown): Gate[] | null {
  if (!isNpc(id) || !GATES[id]) return null
  return GATES[id].map(copy)
}

/** 某门槛是否解锁 */
export function isUnlocked(id: unknown, gateId: unknown, trust: number): boolean {
  if (!isNpc(id) || typeof gateId !== 'string') return false
  const t = clean(trust)
  if (t < 0) return false
  return (GATES[id] ?? []).some((g) => g.id === gateId && g.minTrust <= t)
}

/** 已解锁的门槛 id */
export function gatesFor(id: unknown, trust: number): string[] {
  if (!isNpc(id)) return []
  const t = clean(trust)
  if (t < 0) return []
  return (GATES[id] ?? []).filter((g) => g.minTrust <= t).map((g) => g.id)
}

/** 全部门槛 id */
export function gateIds(id: unknown): string[] {
  if (!isNpc(id) || !GATES[id]) return []
  return GATES[id].map((g) => g.id)
}

/** 一行可读，未知给空串 */
export function gateLine(id: unknown, trust: number): string {
  const table: Gate[] = isNpc(id) ? GATES[id as string] ?? [] : []
  const labels = gatesFor(id, trust)
    .map((gid) => table.find((g: Gate) => g.id === gid)?.label)
    .filter((s): s is string => !!s)
  return labels.length ? labels.join('、') : ''
}
