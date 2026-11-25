import { describe, expect, it } from 'vitest'
import { bagPageReadout } from '../client/ui/bagPageReadout'
import { INVENTORY_SLOTS } from '../shared/constants'
import { inventorySummary } from '../client/ui/bagInfo'
import type { InventorySlot, ItemId } from '../shared/types'

const slot = (itemId: ItemId, count = 1): InventorySlot => ({ itemId, count })

describe('bagPageReadout 背包页一眼读数', () => {
  it('正常背包：摘要/预警/角标/审计来自同一份背包，没有坏数据提示', () => {
    const inv = [slot('jinchuangyao', 3), slot('zhusun', 5)]
    const r = bagPageReadout(inv, 1)
    expect(r.summary).toEqual(inventorySummary(inv, 1))
    expect(r.fill.fill).toBe('ok')
    expect(r.badge).toBe(false)
    expect(r.note).toBe('')
    expect(r.audit.used).toBe(r.summary.used)
  })

  it('坏槽被分四类写进提示，占用仍与摘要同源', () => {
    const inv = [
      slot('jinchuangyao', 3), slot('nope' as never), null,
      { itemId: undefined, count: 1 }, { itemId: 'tiejian', count: NaN },
    ] as unknown as InventorySlot[]
    const r = bagPageReadout(inv, 1)
    expect(r.note).toContain('4 格坏数据')
    expect(r.note).toContain('1 空格')
    expect(r.note).toContain('1 不认识')
    expect(r.note).toContain('1 缺 id')
    expect(r.note).toContain('1 件数异常')
    expect(r.audit.used).toBe(r.summary.used)
  })

  it('满包时角标亮、预警给出捡不进来的提示', () => {
    const inv = Array.from({ length: INVENTORY_SLOTS }, () => slot('zhusun'))
    const r = bagPageReadout(inv, 1)
    expect(r.summary.used).toBe(INVENTORY_SLOTS)
    expect(r.badge).toBe(true)
    expect(r.fill.fill).toBe('full')
    expect(r.fill.text).toContain('满了')
  })

  it('坏输入退化成空读数，不抛错也不产出 NaN 文案', () => {
    const r = bagPageReadout(null, NaN)
    expect(r.summary.used).toBe(0)
    expect(r.note).toBe('')
    expect(r.badge).toBe(false)
    expect(bagPageReadout(42 as never, 1).audit.total).toBe(0)
  })
})
