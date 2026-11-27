/**
 * NPC 招呼层次 —— 从生分到熟络的几句话，纯数据。
 *
 * ⚠ 文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const LAYERS: Record<string, string[]> = {
  huolang: ['客官请进。', '又来了？', '自己人，随便看。'],
  tiejiang: ['有事？', '材料齐了？', '炉子给你留着火。'],
  xuanshangpai: ['少侠留步。', '告示换了。', '来得正好。'],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const rows = (id: unknown): string[] => isNpc(id) && LAYERS[id] ? LAYERS[id] : []

/** 招呼层次（副本），未知给空 */
export function layerOf(id: unknown): string[] {
  return rows(id).slice()
}

/** 一行可读，未知给空串 */
export function layerLine(id: unknown): string {
  return rows(id).join(' / ')
}

/** 层次数 */
export function layerCount(id: unknown): number {
  return rows(id).length
}

/** 是否层次丰富（>=3） */
export function isWarmLayer(id: unknown): boolean {
  return layerCount(id) >= 3
}

/** 全部 NPC id */
export function layerIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
