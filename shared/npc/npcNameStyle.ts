/**
 * NPC 字号 —— 名号之外的字与行事风格，纯数据。
 *
 * ⚠ 字号与风格 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface NameStyle {
  courtesy: string
  style: string
}

export const NAMES: Record<string, NameStyle> = {
  huolang: { courtesy: '邴四', style: '和气生财' },
  tiejiang: { courtesy: '铁山', style: '沉默是金' },
  xuanshangpai: { courtesy: '守拙', style: '好为人师' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 字号（副本），未知给 null */
export function courtesyOf(id: unknown): NameStyle | null {
  if (!isNpc(id) || !NAMES[id]) return null
  return { ...NAMES[id] }
}

/** 行事风格，未知给空串 */
export function nameStyle(id: unknown): string {
  const n = courtesyOf(id)
  return n ? n.style : ''
}

/** 是否有字号 */
export function hasCourtesy(id: unknown): boolean {
  return courtesyOf(id) !== null
}

/** 全部有字号的 NPC id */
export function nameIds(): string[] {
  return NPC_PROFILES.map((p) => p.id).filter(hasCourtesy)
}

/** 一行可读，未知给空串 */
export function nameLine(id: unknown): string {
  const n = courtesyOf(id)
  return n ? `字${n.courtesy}，${n.style}` : ''
}
