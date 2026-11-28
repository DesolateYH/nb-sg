/**
 * NPC 耳语 —— 附耳过来那句话，纯数据。
 *
 * ⚠ 文案与音量 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Whisper {
  text: string
  volume: number
}

export const WHISPERS: Record<string, Whisper> = {
  huolang: { text: '这价只给你一个人。', volume: 3 },
  tiejiang: { text: '炉底那块铁，别声张。', volume: 1 },
  xuanshangpai: { text: '碑上的字，我念给你听。', volume: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Whisper | null => {
  if (!isNpc(id) || !WHISPERS[id]) return null
  return { ...WHISPERS[id] }
}

/** 耳语（副本），未知给 null */
export function whisperOf(id: unknown): Whisper | null {
  return find(id)
}

/** 耳语文字，未知给空串 */
export function whisperLine(id: unknown): string {
  const w = find(id)
  return w ? w.text : ''
}

/** 音量档，未知给 0 */
export function whisperVolume(id: unknown): number {
  const w = find(id)
  return w ? w.volume : 0
}

/** 是否压低声音（1..2） */
export function isQuiet(id: unknown): boolean {
  const v = whisperVolume(id)
  return v >= 1 && v <= 2
}

/** 全部 NPC id */
export function whisperIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
