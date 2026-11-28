/**
 * NPC 眼色 —— 眼睛的颜色与色调，纯数据。
 *
 * ⚠ 描述与色号 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface EyeColor {
  text: string
  code: number
  dark: boolean
}

export const EYE_COLORS: Record<string, EyeColor> = {
  huolang: { text: '浅褐', code: 0x8b6f47, dark: false },
  tiejiang: { text: '深黑', code: 0x1a1a1a, dark: true },
  xuanshangpai: { text: '灰白', code: 0xaaaaaa, dark: false },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): EyeColor | null => {
  if (!isNpc(id) || !EYE_COLORS[id]) return null
  return { ...EYE_COLORS[id] }
}

/** 眼色（副本），未知给 null */
export function eyeColorOf(id: unknown): EyeColor | null {
  return find(id)
}

/** 眼色文字，未知给空串 */
export function eyeLine(id: unknown): string {
  const e = find(id)
  return e ? `${e.text}的眼睛` : ''
}

/** 色号，未知给 0 */
export function eyeCode(id: unknown): number {
  const e = find(id)
  return e ? e.code : 0
}

/** 是否深色眼睛 */
export function isDarkEyes(id: unknown): boolean {
  const e = find(id)
  return !!e && e.dark
}

/** 全部 NPC id */
export function eyeIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
