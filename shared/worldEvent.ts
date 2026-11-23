import { TICK_RATE } from './constants'

/**
 * 世界事件 —— 世界内容里的「世界事件」那一层。
 *
 * 天气（shared/weather）让同一张图在不同时候是两个样子，但那只是色罩。
 * 世界事件再给一层「此时此刻世界上在发生什么」的说法：太平 / 商队路过 /
 * 妖雾渐起 / 守关躁动。它和天气一样从 tick 现算、不进协议、纯表现 ——
 * 不改任何数值，也不动怪物 AI，两端从同一个 tick 读出同一件事。
 *
 * ⚠ 事件名与轮换表都是 demo 自创：官方没有「世界事件」这套系统，这里只是
 * 给跑图时的世界状态多一层能读出来的叙事，让「现在外面是什么世道」有答案。
 */

export type WorldEventId = 'peace' | 'caravan' | 'mist' | 'fervor'

/** 全部事件，顺序即轮换顺序 */
export const WORLD_EVENT_IDS: WorldEventId[] = ['peace', 'caravan', 'mist', 'fervor']

/** 一场世界事件多久（秒）。比天气一场（150s）长：世界大事不该几分钟一变 */
export const WORLD_EVENT_SPELL_S = 420

/**
 * 轮换表。太平占一半 —— 大事天天有就不叫大事了。表长 7 与事件数 4 互质，
 * 读起来不成规律。
 */
const CYCLE: WorldEventId[] = [
  'peace', 'caravan', 'peace', 'mist', 'peace', 'fervor', 'peace',
]

const NAME: Record<WorldEventId, string> = {
  peace: '太平无事',
  caravan: '商队过境',
  mist: '妖雾渐起',
  fervor: '守关躁动',
}

/** 事件名。未知 id / 原型链键 / 非字符串退回「太平无事」 */
export function worldEventName(id: WorldEventId): string {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(NAME, id)) {
    return NAME.peace
  }
  return NAME[id]
}

/** 这一刻在发生哪场世界事件。非有限/负 tick 归一到非负，不抛 */
export function worldEventAt(tick: number): { id: WorldEventId; name: string } {
  const period = TICK_RATE * WORLD_EVENT_SPELL_S
  let total: number
  if (!Number.isFinite(tick)) {
    total = 0
  } else {
    const span = period * CYCLE.length
    total = Math.floor((((tick % span) + span) % span) / period)
  }
  const id = CYCLE[Math.min(total, CYCLE.length - 1)]
  return { id, name: worldEventName(id) }
}
