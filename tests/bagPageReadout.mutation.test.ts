import { describe, expect, it } from 'vitest'
import { ITEMS } from '../shared/items'
import type { InventorySlot } from '../shared/types'
import { auditBagPage, bagNoticeLines, bagPageReadout, bagSummaryLine } from '../client/ui/bagPageReadout'

const anyItem = Object.keys(ITEMS)[0]!
const slots = (n: number): InventorySlot[] =>
  Array.from({ length: n }, () => ({ itemId: anyItem, count: 1 }) as unknown as InventorySlot)

describe('背包页读数 — 变异硬化（空值守门与边界）', () => {
  it('空读数对象给空提示列表，不因 null 抛错', () => {
    expect(bagNoticeLines(null as unknown as ReturnType<typeof bagPageReadout>)).toEqual([])
  })

  it('没有等级不足的物品时占用行不印「等级不足 0」', () => {
    expect(bagSummaryLine(bagPageReadout([], 1))).not.toContain('等级不足')
  })

  it('任意占用量下的不变量审计都通过，含剩余恰为 2 格的那一档', () => {
    for (let n = 0; n <= 200; n++) {
      expect(auditBagPage(slots(n), 1).ok).toBe(true)
    }
  })
})
