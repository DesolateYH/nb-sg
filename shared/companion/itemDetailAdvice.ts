/**
 * 物品详情读数：未知 id / 原型链键返回 null，复用 items 的权威详情。
 */
import { itemDetail } from '../items'
import type { ItemId } from '../types'

export function itemDetailAdvice(id: unknown) {
  if (typeof id !== 'string') return null
  return itemDetail(id as ItemId)
}
