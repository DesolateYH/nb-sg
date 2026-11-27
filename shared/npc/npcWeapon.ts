/**
 * NPC 随身兵器 —— 每人常用的家伙，纯数据。
 *
 * ⚠ 兵器与威力 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Weapon {
  id: string
  name: string
  power: number
  kind: string
}

export const WEAPONS: Record<string, Weapon> = {
  huolang: { id: 'scale', name: '铜杆秤', power: 2, kind: 'tool' },
  tiejiang: { id: 'hammer', name: '八斤锤', power: 6, kind: 'blade' },
  xuanshangpai: { id: 'brush', name: '旧毛笔', power: 1, kind: 'tool' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 兵器（副本），未知给 null */
export function weaponOf(id: unknown): Weapon | null {
  if (!isNpc(id) || !WEAPONS[id]) return null
  return { ...WEAPONS[id] }
}

/** 兵器名，未知给空串 */
export function weaponName(id: unknown): string {
  const w = weaponOf(id)
  return w ? w.name : ''
}

/** 兵器威力，未知给 0 */
export function weaponPower(id: unknown): number {
  const w = weaponOf(id)
  return w ? w.power : 0
}

/** 是否刀剑类 */
export function isBlade(id: unknown): boolean {
  const w = weaponOf(id)
  return !!w && w.kind === 'blade'
}

/** 全部兵器 id */
export function weaponIds(): string[] {
  return Object.values(WEAPONS).map((w) => w.id)
}
