/**
 * NPC 口头禅 —— 每名 NPC 两三句挂在嘴边的话，评论语时随机取一句附上。
 *
 * 全部 demo 自创；纯数据、不进协议存档。索引一律整数守门，越界给空串。
 */
import { NPCS } from '../npc'

export const CATCHPHRASES: Record<string, readonly string[]> = {
  huolang: ['童叟无欺，概不赊账。', '出门在外，银钱要省着花。'],
  tiejiang: ['炉子不等人。', '好铁不打劣剑。', '材料齐了再来。'],
  xuanshangpai: ['白纸黑字，错不了。', '出门在外，小心为上。'],
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(CATCHPHRASES, id)

/** 索引处的一句口头禅，越界 / 非整数 / 未知 id 给空串 */
export function catchphraseOf(id: unknown, index: number): string {
  if (!isNpc(id)) return ''
  if (!Number.isSafeInteger(index) || index < 0) return ''
  const list = CATCHPHRASES[id]
  return index < list.length ? list[index] : ''
}

/** 在句尾附一句口头禅（取第 0 句），未知 id 原样返回 */
export function withCatchphrase(id: unknown, line: string): string {
  const tail = catchphraseOf(id, 0)
  return tail ? `${line}${tail}` : line
}

/** 该 NPC 的口头禅条数 */
export function catchphraseCount(id: unknown): number {
  return isNpc(id) ? CATCHPHRASES[id].length : 0
}

/** 某句是否属于该 NPC 的口头禅 */
export function isCatchphrase(id: unknown, line: unknown): boolean {
  if (!isNpc(id) || typeof line !== 'string') return false
  return CATCHPHRASES[id].includes(line)
}

/** 把全部口头禅连成一行，未知给空串 */
export function catchphraseLine(id: unknown): string {
  if (!isNpc(id)) return ''
  return CATCHPHRASES[id].join(' ')
}

// 让 NPCS 参与派生校验：名录 id 必须都收录（运行时无副作用）
const DECLARED = new Set(NPCS.map((n) => n.id))
export function catchphraseCoverage(): number {
  let n = 0
  for (const id of DECLARED) if (isNpc(id)) n++
  return n
}
