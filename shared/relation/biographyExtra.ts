/**
 * NPC 小传补遗 —— 在既有小传之外，给每人三段更细的身世章节。
 *
 * 纯数据、不进协议存档。全部章节 demo 自创（官方 NPC 名录未考据完）。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const EXTRA: Record<string, string[]> = {
  huolang: [
    '小时候跟着父亲挑货走乡串户，第一回学会认秤是在溪谷的渡口。',
    '父亲病故后他接了担子，把「童叟无欺」四个字刻在摊板背面。',
    '如今货挑子换成了摊子，他仍习惯每天先数一遍零钱。',
  ],
  tiejiang: [
    '少年时跟矿徒进乱石岗，第一次见赤铁矿脉就挪不开眼。',
    '一场塌方要了同行的命，他出来后支起炉子，再没往深处走过。',
    '炉火常年不熄，他把手艺都教给了愿意学的年轻人。',
  ],
  xuanshangpai: [
    '守陵人之后，小时候在残碑林里跟着长辈认字。',
    '碑林荒了之后，他自告奋勇来翻告示，一翻就是几十年。',
    '夜里风大，他总担心木牌上的字被露水洇没。',
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 三章补遗（副本），未知给空数组 */
export function chaptersOf(id: unknown): string[] {
  if (!isNpc(id) || !EXTRA[id]) return []
  return EXTRA[id].slice()
}

/** 第 n 章，坏索引给空串 */
export function chapterAt(id: unknown, index: number): string {
  if (!isNpc(id) || !Number.isSafeInteger(index) || index < 0) return ''
  const list = EXTRA[id]
  return index < list.length ? list[index] : ''
}

/** 章数，未知给 0 */
export function chapterCount(id: unknown): number {
  return isNpc(id) && EXTRA[id] ? EXTRA[id].length : 0
}

/** 三章连起来的一段文字，未知给空串 */
export function chapterText(id: unknown): string {
  const chapters = chaptersOf(id)
  return chapters.length ? chapters.join('') : ''
}

/** 一行可读，未知给空串 */
export function extraLine(id: unknown): string {
  const name = NPC_PROFILES.find((p) => p.id === id)
  if (!name) return ''
  return `${name.name}·补遗（${chapterCount(id)} 章）`
}
