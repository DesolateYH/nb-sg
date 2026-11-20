import { MOBS } from './mobs'
import type { Terrain } from './map'
import type { MobType } from './types'

/**
 * 四带的「推荐等级」与等级带。
 *
 * 地图上四带从内到外是竹林 / 溪谷 / 古迹 / 乱石岗，但游戏从来没说过「这一带
 * 该几级来」。怪的等级其实已经在 MOBS 里（竹叶青 1 / 小猕猴 2 / 红貂 3 /
 * 小红猪 5），而每带的常驻怪又是按 ringAt 分好的 —— 所以推荐等级不该另抄
 * 一份数字，直接从「哪一带的常驻怪是哪一种」现算，改怪的等级时它自动跟着变。
 *
 * ⚠ 等级带的跨度 ZONE_LEVEL_SPAN 是 demo 自创：官方从不公布推荐等级区间，
 * 这里只是把「推荐等级往后几级还算合适」说成一句能写进 UI 的话。
 */

/** 每一带的常驻怪，也就是「这一带推荐打什么」。第四带取小红猪（不是贴谷壁的精英红貂） */
const REP_MOB: Record<Terrain, MobType> = {
  bamboo: 'zhuyeqing',
  creek: 'xiaomihou',
  ruins: 'hongdiao',
  scree: 'xiaohongzhu',
}

/** 等级带从推荐等级往后跨几级。demo 自创的量级：够读完一带，又不跨到下一带去 */
export const ZONE_LEVEL_SPAN = 4

/** 这一带推荐几级。未知地带退化成 0（表示「没有可推荐的」），不抛也不产 NaN */
export function recommendedLevel(t: Terrain): number {
  if (typeof t !== 'string' || !Object.prototype.hasOwnProperty.call(REP_MOB, t)) return 0
  return MOBS[REP_MOB[t]].level
}

/**
 * 这一带的推荐等级带。下界就是推荐等级，上界加 demo 自创跨度。
 * 未知地带退化成 {0,0}，调用方据 min===0 判断「没有可推荐的」。
 */
export function zoneLevelBand(t: Terrain): { min: number; max: number } {
  const base = recommendedLevel(t)
  if (base === 0) return { min: 0, max: 0 }
  return { min: base, max: base + ZONE_LEVEL_SPAN }
}
