import { describe, expect, it } from 'vitest'
import { itemKindOf } from '../client/ui/bagInfo'
import { ITEMS } from '../shared/items'
import type { ItemId } from '../shared/types'

/**
 * 背包页判断一格是消耗品（可点使用）还是别的。原来是裸读
 * `ITEMS[s.itemId].kind`：坏快照或滚动发布的新物品 id 会让整页打白。
 */

describe('itemKindOf', () => {
  it('已知物品给出它的 kind', () => {
    const id = Object.keys(ITEMS)[0]!
    expect(itemKindOf(id)).toBe(ITEMS[id as ItemId]!.kind)
  })

  it('未知 id 与原型键退化成 unknown，不抛错', () => {
    expect(itemKindOf('not-an-item')).toBe('unknown')
    expect(itemKindOf('toString')).toBe('unknown')
    expect(itemKindOf('')).toBe('unknown')
    expect(itemKindOf(null as never)).toBe('unknown')
  })
})
