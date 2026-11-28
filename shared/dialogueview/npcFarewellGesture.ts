/**
 * NPC 告别动作 —— 走时对方做个什么动作，纯数据。
 *
 * ⚠ 动作文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const GESTURES: Record<string, Record<string, string>> = {
  huolang: { cold: '摆了摆手', warm: '拱手作揖' },
  tiejiang: { cold: '头也没抬', warm: '在围裙上擦擦手，抱了抱拳' },
  xuanshangpai: { cold: '继续念告示', warm: '起身送到门口，作了个揖' },
}

const ALL: readonly string[] = ['cold', 'warm']
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, tier: unknown): string => {
  if (!isNpc(id) || typeof tier !== 'string') return ''
  const table = GESTURES[id]
  return table && Object.prototype.hasOwnProperty.call(table, tier) ? table[tier] : ''
}

/** 告别动作，未知给空串 */
export function gestureOf(id: unknown, tier: unknown): string {
  return find(id, tier)
}

/** 是否作揖（warm 档） */
export function isBow(id: unknown, tier: unknown): boolean {
  return tier === 'warm' && find(id, tier) !== ''
}

/** 告别档位：传 id 则列该 NPC 的，不传列全部 */
export function gestureTiers(id?: unknown): string[] {
  if (id !== undefined) {
    if (!isNpc(id) || !GESTURES[id]) return []
    return ALL.filter((t) => Object.prototype.hasOwnProperty.call(GESTURES[id], t))
  }
  return ALL.slice()
}

/** 该 NPC 的告别档数 */
export function gestureCount(id: unknown): number {
  return gestureTiers(id).length
}

/** 一行可读，未知给空串 */
export function gestureLine(id: unknown, tier: unknown): string {
  const text = find(id, tier)
  return text ? `${id}：${text}` : ''
}
