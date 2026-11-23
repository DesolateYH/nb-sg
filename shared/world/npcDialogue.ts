/**
 * NPC 对话树 —— 三名村 NPC 的开场白与后续话题按玩家进度分支。
 *
 * 为什么要做：`shared/npc.ts` 只给了走近提示（hint）与价目表，没有「他说的话」。
 * 一个会说「你回来了」的货郎和一个永远重复第一句的货郎，是两种世界。这里做成
 * 纯数据层：开场白随等级换三档、踏勘满九驿后货郎改口、话题按等级解锁，
 * 全部从玩家已有的 level / visited / kills 现算，不进协议、不进存档。
 *
 * ⚠ 全部台词与门槛是 demo 自创（官方未考据 NPC 对话）。
 */
import { WAYSTATIONS } from '../waystation'

export interface DialogueCtx {
  level: number
  visitedWaystations: readonly string[]
  kills: number
}

export interface DialogueOption {
  id: string
  text: string
}

export interface DialogueNode {
  line: string
  options: readonly DialogueOption[]
}

const NPCS = new Set<string>(['huolang', 'xuanshangpai', 'tiejiang'])

/** 开场白三档：低（1-5）/ 中（6-14）/ 高（15+）。demo 自创门槛 */
const OPENERS: Record<string, readonly [string, string, string]> = {
  huolang: [
    '新面孔？巴郡东郊的货，明码标价，童叟无欺。',
    '又来了。这趟要补药，还是瞧瞧新到的行头？',
    '老主顾了。好东西我给你留着，别处可没这个价。',
  ],
  xuanshangpai: [
    '木牌上贴着告示。想接活儿，先看看自己几斤几两。',
    '告示换过几张了。外头的活越来越不好接。',
    '你这样的身手，木牌上那几张应该不在话下。',
  ],
  tiejiang: [
    '炉子还热着。想打造，先把材料凑齐再来。',
    '赤铁矿我认得，是乱石岗那边的东西。',
    '你的家伙该换换了。我这儿的活，包你顺手。',
  ],
}

/** 踏勘满九驿后货郎的专属招呼 */
const ALL_VISITED_LINE = '九座驿站都走遍了？那你比我这个货郎还认路。'

interface Topic {
  id: string
  text: string
  reply: string
  /** 解锁等级，省略表示人人可问 */
  minLevel?: number
}

const TOPICS: Record<string, readonly Topic[]> = {
  huolang: [
    { id: 'price', text: '打听行情', reply: '竹笋、芦根这些山货我收，价钱嘛，物以稀为贵。' },
    { id: 'wares', text: '看看货', reply: '兵器护甲配饰都在架子上，金创药管够。' },
  ],
  xuanshangpai: [
    { id: 'board', text: '看看告示', reply: '一次只能接一张。打完回来交差，五铢和经验都不会少。' },
    { id: 'gather', text: '采集的活儿', reply: '采八份比打五只轻松，赏钱也少一档——想清楚再接。' },
  ],
  tiejiang: [
    { id: 'material', text: '问材料', reply: '方子都要第四带的赤铁矿，跑一趟是少不了的。' },
    { id: 'forge', text: '谈打造', reply: '十二级就能上手，造出来的东西货郎不卖也不收。', minLevel: 12 },
  ],
}

function levelTier(level: number): 0 | 1 | 2 {
  if (!Number.isFinite(level) || level < 1 || !Number.isInteger(level)) return 0
  if (level >= 15) return 2
  if (level >= 6) return 1
  return 0
}

function visitedCount(visited: unknown): number {
  if (!Array.isArray(visited)) return 0
  const real = new Set<string>(WAYSTATIONS.map((w) => w.id))
  const seen = new Set<string>()
  for (const v of visited) if (typeof v === 'string' && real.has(v)) seen.add(v)
  return seen.size
}

function unlocked(id: string, ctx: DialogueCtx | null | undefined): readonly DialogueOption[] {
  const topics = TOPICS[id] ?? []
  const lv = ctx && Number.isFinite(ctx.level) ? ctx.level : 1
  return topics
    .filter((t) => t.minLevel === undefined || lv >= t.minLevel)
    .map((t) => ({ id: t.id, text: t.text }))
}

function openingLine(id: string, ctx: DialogueCtx | null | undefined): string {
  const all = WAYSTATIONS.length
  if (id === 'huolang' && ctx && visitedCount(ctx.visitedWaystations) >= all) {
    return ALL_VISITED_LINE
  }
  const lv = ctx && Number.isFinite(ctx.level) ? ctx.level : 1
  return OPENERS[id][levelTier(lv)]
}

export function npcDialogue(npcId: unknown, ctx: DialogueCtx | null | undefined): DialogueNode | null {
  if (typeof npcId !== 'string' || !NPCS.has(npcId)) return null
  return { line: openingLine(npcId, ctx), options: unlocked(npcId, ctx) }
}

export function dialogueReply(npcId: unknown, optionId: unknown, ctx: DialogueCtx | null | undefined): string {
  if (typeof npcId !== 'string' || !NPCS.has(npcId)) return ''
  if (typeof optionId !== 'string') return ''
  const topics = TOPICS[npcId] ?? []
  const topic = topics.find((t) => t.id === optionId)
  if (!topic || (topic.minLevel !== undefined && (!ctx || !Number.isFinite(ctx.level) || ctx.level < topic.minLevel))) {
    return ''
  }
  return topic.reply
}
