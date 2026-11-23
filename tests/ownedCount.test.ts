import { describe, expect, it } from 'vitest'
import { ownedCount } from '../client/ui/bagInfo'
import type { InventorySlot, ItemId } from '../shared/types'

/**
 * 商店页「已有 N」那一行。买药之前最想知道的是「我现在有几瓶」，可商店
 * 原来只报自己身上的钱和货价，库存得翻回背包数。纯函数从背包现算。
 */

const inv = (id: string, count: number): InventorySlot[] => (
  [{ itemId: id as ItemId, count }]
)

describe('ownedCount', () => {
  it('同一物品多行累加', () => {
    expect(ownedCount([...inv('jinchuangyao', 2), ...inv('jinchuangyao', 3)], 'jinchuangyao'))
      .toBe(5)
  })

  it('没有 / 坏读数 / 坏快照都是 0', () => {
    expect(ownedCount(inv('jinchuangyao', 2), 'xiaoducang')).toBe(0)
    expect(ownedCount(inv('jinchuangyao', NaN), 'jinchuangyao')).toBe(0)
    expect(ownedCount(null, 'jinchuangyao')).toBe(0)
  })
})
