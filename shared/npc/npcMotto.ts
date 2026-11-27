/**
 * NPC 信条 —— 由门派派生一句为人处世的准则，纯数据。
 *
 * ⚠ 词条 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export const MOTTOES: Record<string, string> = {
  '行商': '明码标价，童叟无欺。',
  '铸剑一脉': '好铁不打劣剑。',
  '守陵人之后': '守住该守的，莫问为什么。',
}

const find = (id: unknown) =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

/** 门派对应的信条，未知给空串 */
export function mottoBySect(sect: unknown): string {
  if (typeof sect !== 'string' || !Object.prototype.hasOwnProperty.call(MOTTOES, sect)) return ''
  return MOTTOES[sect]
}

/** NPC 的信条，未知给空串 */
export function mottoOf(id: unknown): string {
  const p = find(id)
  return p ? mottoBySect(p.sect) : ''
}

/** 是否某人的信条 */
export function isMotto(id: unknown, text: unknown): boolean {
  return typeof text === 'string' && mottoOf(id) === text
}

/** 信条条数（有则 1） */
export function mottoCount(id: unknown): number {
  return mottoOf(id) ? 1 : 0
}

/** 一行可读，未知给空串 */
export function mottoLine(id: unknown): string {
  const text = mottoOf(id)
  return text ? `信条：${text}` : ''
}
