import { describe, it, expect } from 'vitest'
import { craftSummary } from '../client/ui/craftInfo'
import { RECIPES } from '../shared/craft'
import type { InventorySlot, ItemId } from '../shared/types'

const slot = (itemId: ItemId, count: number): InventorySlot => ({ itemId, count })

describe('craftSummary', () => {
  it('等级不够时三个方子全锁住 —— 缺料和缺钱也照实报，不掩盖', () => {
    const s = craftSummary([], 0, 1, true)
    expect(s.total).toBe(RECIPES.length)
    expect(s.craftable).toBe(0)
    expect(s.levelLocked).toBe(RECIPES.length)
    expect(s.shortMaterials).toBe(RECIPES.length)
    expect(s.shortMoney).toBe(RECIPES.length)
  })

  it('备齐第一个方子的料和钱时，恰好一个可造', () => {
    const s = craftSummary([
      slot('chitiekuang', 6), slot('dongwupi', 3), slot('canyu', 2),
    ], 260, 12, true)
    expect(s.craftable).toBe(1)
    expect(s.levelLocked).toBe(0)
    expect(s.shortMaterials).toBe(RECIPES.length - 1)
    // 后两个方子也是 260 / 340 五铢：260 够前两个，只有最贵那个缺钱
    expect(s.shortMoney).toBe(1)
  })

  it('坏输入不炸 —— 没有背包、坏等级、未知物品都不该让打造页抛错', () => {
    expect(craftSummary(null, 0, 12, true).craftable).toBe(0)
    expect(craftSummary([slot('nope' as never, 9)], 9999, NaN, true).levelLocked)
      .toBe(RECIPES.length)
  })

  it('不在铁匠炉前时「可造」为 0 —— 卡片按钮也按这一把锁禁用', () => {
    // 评审抓到的不一致：页头报「可造 1」而卡片上一个按钮都点不动，
    // 玩家会以为自己看错了。两处必须同一套判据。
    const inv = [slot('chitiekuang', 6), slot('dongwupi', 3), slot('canyu', 2)]
    expect(craftSummary(inv, 260, 12, true).craftable).toBe(1)
    expect(craftSummary(inv, 260, 12, false).craftable).toBe(0)
  })
})
