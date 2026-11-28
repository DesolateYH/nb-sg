/**
 * NPC 坐骑 —— 谁骑什么赶路，纯数据（null 表示没有坐骑）。
 *
 * ⚠ 坐骑与速度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Mount {
  name: string
  speed: number
}

export const MOUNTS: Record<string, Mount | null> = {
  huolang: { name: '驮货瘦驴', speed: 2 },
  tiejiang: null,
  xuanshangpai: null,
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Mount | null => {
  if (!isNpc(id) || !Object.prototype.hasOwnProperty.call(MOUNTS, id)) return null
  const m = MOUNTS[id]
  return m ? { ...m } : null
}

/** 坐骑（副本），无坐骑 / 未知给 null */
export function mountOf(id: unknown): Mount | null {
  return find(id)
}

/** 坐骑速度，无则 0 */
export function mountSpeed(id: unknown): number {
  const m = find(id)
  return m ? m.speed : 0
}

/** 是否有坐骑 */
export function hasMount(id: unknown): boolean {
  return find(id) !== null
}

/** 有坐骑的 NPC id */
export function mountIds(): string[] {
  return NPC_PROFILES.map((p) => p.id).filter(hasMount)
}

/** 一行可读，未知 / 无坐骑给空串 */
export function mountLine(id: unknown): string {
  const m = find(id)
  return m ? `${id}骑${m.name}` : ''
}
