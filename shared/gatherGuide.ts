/**
 * 采集顾问：把采集点的收益读成人能比较的数。
 * 纯函数；不进协议/存档。数值取自既有采集表与价目表。
 * ⚠ 采集收益是 demo 自创玩法。
 */
import { GATHER_MAX, GATHER_MIN } from './gather'
import { BUYBACK } from './npc'
import type { ItemId } from './types'

/** 四种可采集物（与 bounty.ts 的 GatherBountyId 同一组） */
const GATHERABLE = ['zhusun', 'lugen', 'canyu', 'chitiekuang'] as const

/** 一次采集的期望个数（区间中点） */
const AVG_COUNT = (GATHER_MIN + GATHER_MAX) / 2

/**
 * 采一处采集点的期望收购价收益 = 期望个数 × 该物货郎收购价。
 *
 * 让「这一趟采集值不值」变成能读的数；只认四种采集物，
 * 掉落材料（貂皮等）/ 原型键 / 非字符串返回 0。
 */
export function gatherYieldValue(item: ItemId): number {
  if (typeof item !== 'string') return 0
  if (!(GATHERABLE as readonly string[]).includes(item)) return 0
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, item)) return 0
  const price = BUYBACK[item]
  if (price === undefined || !Number.isFinite(price)) return 0
  return AVG_COUNT * price
}
