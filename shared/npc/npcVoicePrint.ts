/**
 * NPC 声纹 —— 嗓音的底色与高低，纯数据。
 *
 * ⚠ 文案与音高 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface VoicePrint {
  text: string
  pitch: number
}

export const PRINTS: Record<string, VoicePrint> = {
  huolang: { text: '清亮，语速快', pitch: 5 },
  tiejiang: { text: '低沉，像磨刀石', pitch: 1 },
  xuanshangpai: { text: '沙哑，爱拖长音', pitch: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): VoicePrint | null => {
  if (!isNpc(id) || !PRINTS[id]) return null
  return { ...PRINTS[id] }
}

/** 声纹（副本），未知给 null */
export function printOf(id: unknown): VoicePrint | null {
  return find(id)
}

/** 声纹文字，未知给空串 */
export function printLine(id: unknown): string {
  const v = find(id)
  return v ? v.text : ''
}

/** 音高档，未知给 0 */
export function pitchOf(id: unknown): number {
  const v = find(id)
  return v ? v.pitch : 0
}

/** 是否低沉嗓音（<=2） */
export function isDeepVoice(id: unknown): boolean {
  const v = find(id)
  return !!v && v.pitch > 0 && v.pitch <= 2
}

/** 全部 NPC id */
export function printIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
