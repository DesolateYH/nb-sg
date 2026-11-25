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

describe('ownedCount 数值边界', () => {
  it('超大有限件数按坏读数丢弃，不把 Infinity 显示给玩家', () => {
    expect(ownedCount([
      ...inv('jinchuangyao', 1e308), ...inv('jinchuangyao', 1e308),
    ], 'jinchuangyao')).toBe(0)
    expect(ownedCount(inv('jinchuangyao', Infinity), 'jinchuangyao')).toBe(0)
    expect(ownedCount(inv('jinchuangyao', -5), 'jinchuangyao')).toBe(0)
  })

  it('多行安全整数累加溢出时也退化为 0，合法小数仍向下取整', () => {
    const many = Array.from({ length: 40 }, () => inv('jinchuangyao', 9007199254740991))
    expect(ownedCount(many.flat(), 'jinchuangyao')).toBe(0)
    expect(ownedCount(inv('jinchuangyao', 2.9), 'jinchuangyao')).toBe(2)
    expect(ownedCount(inv('jinchuangyao', 3), 'jinchuangyao')).toBe(3)
  })
})
