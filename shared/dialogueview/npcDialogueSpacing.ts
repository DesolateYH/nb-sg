/**
 * NPC 对话间距 —— 文字框离人多远，纯数据。
 *
 * ⚠ 间距数值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Spacing {
  text: string
  value: number
}

export const SPACINGS: Record<string, Spacing> = {
  huolang: { text: '紧贴摊子', value: 10 },
  tiejiang: { text: '离炉子稍远', value: 18 },
  xuanshangpai: { text: '守着木牌半步', value: 14 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Spacing | null => {
  if (!isNpc(id) || !SPACINGS[id]) return null
  return { ...SPACINGS[id] }
}

/** 间距（副本），未知给 null */
export function spacingOf(id: unknown): Spacing | null {
  return find(id)
}

/** 间距数值，未知给 0 */
export function spacingValue(id: unknown): number {
  const s = find(id)
  return s ? s.value : 0
}

/** 是否贴近（<=12） */
export function isTight(id: unknown): boolean {
  const v = spacingValue(id)
  return v > 0 && v <= 12
}

/** 全部 NPC id */
export function spacingIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function spacingLine(id: unknown): string {
  const s = find(id)
  return s ? `${s.text}（${s.value}px）` : ''
}
