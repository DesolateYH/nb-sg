/**
 * NPC 画像描述 —— 一段可供 UI 展示的人物白描，纯数据。
 *
 * ⚠ 描述词 demo 自创。不进协议存档，两端现算同值。
 */
import { NPCS } from '../npc'

export interface Portrait {
  face: string
  build: string
  mien: string
}

export const PORTRAITS: Record<string, Portrait> = {
  huolang: { face: '圆脸，眼角带笑', build: '中等身量', mien: '一副精明相' },
  tiejiang: { face: '方脸，络腮胡', build: '肩宽背厚', mien: '不怒自威' },
  xuanshangpai: { face: '瘦脸，皱纹深', build: '微微佝偻', mien: '慈眉善目' },
}

const KNOWN = new Set<string>(NPCS.map((n) => n.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** id 的稳定哈希 */
export function portraitSeed(id: unknown): number {
  if (!isNpc(id)) return 0
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** 画像（副本），未知给 null */
export function portraitOf(id: unknown): Portrait | null {
  if (!isNpc(id) || !PORTRAITS[id]) return null
  return { ...PORTRAITS[id] }
}

/** 一行可读，未知给空串 */
export function portraitLine(id: unknown): string {
  const p = portraitOf(id)
  return p ? `${p.face}，${p.build}，${p.mien}。` : ''
}

/** 是否画像里的文字 */
export function isPortrait(id: unknown, text: unknown): boolean {
  const p = portraitOf(id)
  return !!p && typeof text === 'string' && Object.values(p).includes(text)
}

/** 画像条数（有则 1） */
export function portraitCount(id: unknown): number {
  return portraitOf(id) ? 1 : 0
}
