/**
 * NPC 闲聊 —— 没正事时可听的几句闲话，按 tick 轮转。
 *
 * tick 外部传入；纯数据、两端现算、不进协议存档。台词 demo 自创。
 */
import { NPCS } from '../npc'

export const SMALLTALK: Record<string, readonly string[]> = {
  huolang: [
    '今早雾大，路上滑，挑货差点摔一跤。',
    '溪谷那边的笋，今年比往年甜。',
    '昨夜有旅人路过，说谷外头下了场好雨。',
  ],
  tiejiang: [
    '锤子握久了，手上的茧自己会长出来。',
    '炉温差一点，打出来的刃就差一截。',
    '隔壁货郎的秤，比我的锤还准。',
  ],
  xuanshangpai: [
    '今早风小，木牌上的字没被吹歪。',
    '有人从谷外带回一张新告示，字写得真好看。',
    '碑林那边鸟叫得凶，准是要变天。',
  ],
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(SMALLTALK, id)

const safeTick = (tick: number): number =>
  Number.isSafeInteger(tick) && tick >= 0 ? tick : 0

/** 稳定种子（id 字符码和），供 UI 决定起始句 */
export function smallTalkSeed(id: unknown): number {
  if (!isNpc(id)) return 0
  let s = 0
  for (let i = 0; i < id.length; i++) s = (s + id.charCodeAt(i)) % 1000000007
  return s
}

/** 按 tick 取一句闲聊，坏 tick 退到第一句，未知 NPC 给空串 */
export function smallTalkOf(id: unknown, tick: number): string {
  if (!isNpc(id)) return ''
  const list = SMALLTALK[id]
  return list[safeTick(tick) % list.length]
}

export function smallTalkCount(id: unknown): number {
  return isNpc(id) ? SMALLTALK[id].length : 0
}

/** 某句是否属于该 NPC 的闲聊 */
export function isSmallTalk(id: unknown, line: unknown): boolean {
  if (!isNpc(id) || typeof line !== 'string') return false
  return SMALLTALK[id].includes(line)
}

/** 一行可读：「姓名：闲聊」，未知给空串 */
export function smallTalkLine(id: unknown, tick: number): string {
  if (!isNpc(id)) return ''
  const name = NPCS.find((n) => n.id === id)!.name
  return `${name}：${smallTalkOf(id, tick)}`
}
