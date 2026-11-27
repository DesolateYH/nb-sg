/**
 * NPC 可问话题 —— 每个话题带解锁等级与答复，按玩家等级过滤。
 *
 * 等级外部传入；纯数据、不进协议存档。话题与门槛 demo 自创。
 */
import { NPCS } from '../npc'

export interface Topic {
  id: string
  text: string
  reply: string
  minLevel: number
}

export const TOPICS: Record<string, readonly Topic[]> = {
  huolang: [
    { id: 'goods', text: '你这都卖些什么？', reply: '药品、回城符，还有几件趁手的兵器。', minLevel: 1 },
    { id: 'road', text: '这一带水路怎么走？', reply: '溪谷那边有筏工，找他们就行。', minLevel: 5 },
    { id: 'old', text: '你挑了几年货了？', reply: '三代人了。谷里的路我闭着眼都认得。', minLevel: 10 },
  ],
  tiejiang: [
    { id: 'forge', text: '打造要什么材料？', reply: '兵器要赤铁矿，护具要皮子。', minLevel: 1 },
    { id: 'ore', text: '赤铁矿哪儿出？', reply: '乱石岗崖面那片暗红，就是矿脉。', minLevel: 5 },
    { id: 'master', text: '你师父是谁？', reply: '铸剑一脉的老匠人，早不在了。', minLevel: 10 },
  ],
  xuanshangpai: [
    { id: 'board', text: '这告示怎么接？', reply: '看清楚门槛，接了就得办成。', minLevel: 1 },
    { id: 'far', text: '最远的活在哪儿？', reply: '乱石岗，接之前先掂量掂量。', minLevel: 5 },
    { id: 'secret', text: '碑林有什么讲究？', reply: '有块碑刻着「守」字，底下的事就不好说了。', minLevel: 10 },
  ],
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(TOPICS, id)

const safeLevel = (level: number): number =>
  Number.isFinite(level) && level >= 1 && Number.isInteger(level) ? level : 1

/** 等级解锁的话题（副本，按 minLevel 升序） */
export function topicsFor(id: unknown, level: number): Topic[] {
  if (!isNpc(id)) return []
  const lv = safeLevel(level)
  return TOPICS[id].filter((t) => t.minLevel <= lv)
    .slice()
    .sort((a, b) => a.minLevel - b.minLevel)
    .map((t) => ({ ...t }))
}

/** 按话题 id 取答复；话题不存在或等级不够给空串 */
export function topicReply(id: unknown, topicId: unknown, level: number): string {
  if (!isNpc(id) || typeof topicId !== 'string') return ''
  const t = TOPICS[id].find((row) => row.id === topicId)
  if (!t || safeLevel(level) < t.minLevel) return ''
  return t.reply
}

/** 是否可问某话题 */
export function canAsk(id: unknown, topicId: unknown, level: number): boolean {
  return topicReply(id, topicId, level) !== ''
}

/** 该 NPC 的全部话题数 */
export function topicCount(id: unknown): number {
  return isNpc(id) ? TOPICS[id].length : 0
}

/** 按 id 取话题定义（副本），未知给 null */
export function topicById(id: unknown, topicId: unknown): Topic | null {
  if (!isNpc(id) || typeof topicId !== 'string') return null
  const t = TOPICS[id].find((row) => row.id === topicId)
  return t ? { ...t } : null
}

// NPCS 仅用于覆盖率自检，不产生副作用
export function topicCoverage(): number {
  return NPCS.filter(isNpc).length
}
