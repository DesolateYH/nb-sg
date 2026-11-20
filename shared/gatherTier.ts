import { GATHER_NODES } from './gather'
import { ringAt } from './map'
import type { Terrain } from './map'
import type { ItemId } from './types'

/**
 * 采集点分级。
 *
 * 四带各产一样东西，价钱越外越贵 —— 但「哪一样是几档」之前只活在坐标和
 * BUYBACK 价目表里，UI 想给采集点标个「一阶~四阶」没处取。这里从采集点
 * 实际所在的带现算档位：竹林一阶、溪谷二阶、古迹三阶、乱石岗四阶。
 * 档位跟着 ringAt 走，改了地图坐标或带边界它自动跟着变，不存在抄一份
 * 数字随后漂移的问题。
 *
 * ⚠ 「一阶~四阶」的叫法与档数都是 demo 自创：官方没有采集物分级这套体系，
 * 这里只是把「越往外越值钱」这件已经成立的事说成一句能写在图例上的话。
 */

const TIER_OF_TERRAIN: Record<Terrain, number> = {
  bamboo: 1, creek: 2, ruins: 3, scree: 4,
}

const TIER_NAME: Record<number, string> = {
  1: '一阶', 2: '二阶', 3: '三阶', 4: '四阶',
}

/** 这种采集物是几档（1~4）。查不到或坏输入返回 0（表示「没有档位」） */
export function gatherTierOf(item: ItemId): number {
  if (typeof item !== 'string') return 0
  const node = GATHER_NODES.find((n) => n.item === item)
  if (!node) return 0
  return TIER_OF_TERRAIN[ringAt(node.x, node.y)]
}

/** 档位的中文名。非 1~4 的整数返回空串 */
export function gatherTierName(tier: number): string {
  if (!Number.isInteger(tier)) return ''
  return Object.prototype.hasOwnProperty.call(TIER_NAME, tier) ? TIER_NAME[tier] : ''
}
