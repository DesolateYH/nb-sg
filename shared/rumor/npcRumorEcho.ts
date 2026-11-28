/**
 * 传闻回响 —— 听到消息后各人怎么说，纯数据。
 *
 * ⚠ 回响文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))

export const ECHOES: Record<string, Record<string, string>> = {
  '旧道': {
    tiejiang: '那条路，我年轻时见过。',
    xuanshangpai: '告示上从没写过这条。',
  },
  '残玉': {
    huolang: '溪谷的玉片不值钱，但好看。',
    xuanshangpai: '碑林那边也有类似的。',
  },
  '守字碑': {
    huolang: '货郎说，认不出就别乱猜。',
    tiejiang: '铁匠听了只敲他的铁。',
  },
}

const hasRumor = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(ECHOES, v)

const find = (rumor: unknown, who: unknown): string => {
  if (!hasRumor(rumor) || typeof who !== 'string' || !IDS.has(who)) return ''
  const table = ECHOES[rumor]
  return Object.prototype.hasOwnProperty.call(table, who) ? table[who] : ''
}

/** 回响文字，未知给空串 */
export function echoOf(rumor: unknown, who: unknown): string {
  return find(rumor, who)
}

/** 是否有回响 */
export function isEchoing(rumor: unknown, who: unknown): boolean {
  return find(rumor, who) !== ''
}

/** 全部传闻 id */
export function echoRumors(): string[] {
  return Object.keys(ECHOES)
}

/** 一行可读，未知给空串 */
export function echoLine(rumor: unknown, who: unknown): string {
  const text = find(rumor, who)
  return text ? `${who}：${text}` : ''
}
