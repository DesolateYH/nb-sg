/**
 * NPC 每日问候轮换：同一个 NPC 每天说池子里的一句，相邻两天不同，一周内轮完一遍。
 * 纯函数；不进协议/存档。day 由调用方传入（如按真实日期折算的天序号），这里不读时钟。
 *
 * 调用方（计划）：与 NPC 搭话的第一句（storyQuestView 的对白之前）。
 * 问候文案全是 demo 自创，只为把轮换机制跑通，正式文案另行审定。
 */

import { NPCS } from './npc'

export const DAILY_GREETINGS: readonly string[] = Object.freeze([
  '今儿风大，客官慢走。',
  '刚进了一批货，要看看吗？',
  '南边不太平，路上多留神。',
  '天色不早了，早去早回。',
  '前几日有人来打听你，我没多嘴。',
  '今儿的价钱比昨儿好些。',
])

/** 字符串的确定性哈希，同一 id 每次得同一个起点 */
function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return h
}

/**
 * 第 day 天该 NPC 的问候。未知 NPC 返回空串；day 非有限时按第 0 天；负数也正常轮换。
 * 取模先对两个加数各自取余再相加，避免大数下的精度问题。
 */
export function dailyGreetingOf(npcId: unknown, day: number): string {
  if (typeof npcId !== 'string' || !NPCS.some((n) => n.id === npcId)) return ''
  const n = DAILY_GREETINGS.length
  const d = Number.isFinite(day) ? Math.floor(day) : 0
  const idx = (((hashId(npcId) % n) + (d % n)) % n + n) % n
  return DAILY_GREETINGS[idx]
}
