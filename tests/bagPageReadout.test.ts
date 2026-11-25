import { describe, expect, it } from 'vitest'
import {
  bagPageReadout, bagSummaryLine, bagNoticeLines, auditBagPage,
} from '../client/ui/bagPageReadout'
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

describe('bagPageReadout 呈现文案', () => {
  it('占用一行把分类与等级不足都写明，坏摘要不产出 NaN', () => {
    const line = bagSummaryLine(bagPageReadout([
      slot('jinchuangyao', 2), slot('zhusun', 5), slot('jingtiedao'),
    ], 1))
    expect(line).toContain(`占用 3/${INVENTORY_SLOTS}`)
    expect(line).toContain('消耗品 1')
    expect(line).toContain('装备 1')
    expect(line).toContain('材料 1')
    expect(line).toContain('等级不足 1')
    expect(bagSummaryLine({ ...bagPageReadout([], 1), summary: { ...bagPageReadout([], 1).summary, used: NaN } }))
      .not.toMatch(/NaN|undefined/)
  })

  it('提示行按「满包预警 → 坏数据说明」固定顺序，干净包没有提示', () => {
    expect(bagNoticeLines(bagPageReadout([slot('zhusun')], 1))).toEqual([])
    const full = bagPageReadout(
      Array.from({ length: INVENTORY_SLOTS - 2 }, () => slot('zhusun'))
        .concat(slot('nope' as never)) as InventorySlot[], 1,
    )
    const lines = bagNoticeLines(full)
    expect(lines).toHaveLength(2)
    expect(lines[0]).toContain('只剩 1 格')
    expect(lines[1]).toContain('坏数据')
  })
})

describe('bagPageReadout 跨模块不变量审计', () => {
  it('摘要/审计/预警/角标/提示全部自洽，坏包也保持同一套判据', () => {
    const inv = [
      slot('jinchuangyao', 3), slot('tiejian'), slot('nope' as never), null,
    ] as unknown as InventorySlot[]
    const a = auditBagPage(inv, 1)
    expect(a.usedMatchesAudit).toBe(true)
    expect(a.slotsPartitioned).toBe(true)
    expect(a.fillConsistent).toBe(true)
    expect(a.badgeConsistent).toBe(true)
    expect(a.noteConsistent).toBe(true)
    expect(a.ok).toBe(true)
    const full = auditBagPage(
      Array.from({ length: INVENTORY_SLOTS }, () => slot('zhusun')), 1,
    )
    expect(full.ok).toBe(true)
  })

  it('审计确定：同一背包重复调用逐字段一致', () => {
    const inv = [slot('jinchuangyao', 3), slot('tiejian')]
    expect(auditBagPage(inv, 1)).toEqual(auditBagPage(inv, 1))
    expect(auditBagPage(null, NaN).ok).toBe(true)
  })
})
