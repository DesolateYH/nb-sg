/**
 * NPC 称号徽记 —— 挂在名号前的小徽记与色号，纯数据。
 *
 * ⚠ 徽记与色号 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Badge {
  id: string
  color: number
  label: string
}

export const BADGES: Record<string, Badge> = {
  huolang: { id: 'coin', color: 0xd4a017, label: '金货牌' },
  tiejiang: { id: 'hammer', color: 0x8b4513, label: '铁锤记' },
  xuanshangpai: { id: 'stele', color: 0x4682b4, label: '碑文印' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 徽记（副本），未知给 null */
export function badgeOf(id: unknown): Badge | null {
  if (!isNpc(id) || !BADGES[id]) return null
  return { ...BADGES[id] }
}

/** 徽记色号，未知给 0 */
export function badgeColor(id: unknown): number {
  const b = badgeOf(id)
  return b ? b.color : 0
}

/** 是否该 NPC 的徽记 id */
export function isBadge(id: unknown, badgeId: unknown): boolean {
  const b = badgeOf(id)
  return !!b && typeof badgeId === 'string' && b.id === badgeId
}

/** 全部徽记 id */
export function badgeIds(): string[] {
  return Object.values(BADGES).map((b) => b.id)
}

/** 一行可读，未知给空串 */
export function badgeLine(id: unknown): string {
  const b = badgeOf(id)
  return b ? `${b.label}（#${b.color.toString(16)}）` : ''
}
