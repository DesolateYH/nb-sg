import { describe, expect, it } from 'vitest'
import { bagFullBadgeOf } from '../client/ui/menuBadges'
import { inventorySummary } from '../client/ui/bagInfo'
import { INVENTORY_SLOTS } from '../shared/constants'

/**
 * 背包页满包红点。满了之后路上掉的东西捡不进来，而不翻背包就不知道 ——
 * 和打造/悬赏/组队那几颗一样，角标只提示「这一页现在有事」。
 */

describe('bagFullBadgeOf', () => {
  it('满包时亮，没满不亮', () => {
    expect(bagFullBadgeOf({ ...inventorySummary([], 1), used: INVENTORY_SLOTS })).toBe(true)
    expect(bagFullBadgeOf({ ...inventorySummary([], 1), used: INVENTORY_SLOTS - 1 })).toBe(false)
  })

  it('坏摘要不亮也不抛', () => {
    expect(bagFullBadgeOf(null as never)).toBe(false)
    expect(bagFullBadgeOf({ used: NaN, total: 8 } as never)).toBe(false)
  })
})
