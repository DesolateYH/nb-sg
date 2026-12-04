import { describe, expect, it } from 'vitest'
import { equipBlockReason, useBlockReason } from '../client/ui/bagReason'

/** 背包格子按钮禁用原因：空串 = 可以点。 */
describe('equipBlockReason（穿戴）', () => {
  it('等级够时可以穿', () => {
    expect(equipBlockReason(10, 10)).toBe('')
    expect(equipBlockReason(12, 10)).toBe('')
  })

  it('等级不够点名需要的等级', () => {
    expect(equipBlockReason(9, 10)).toBe('需要 10 级才能穿（你 9 级）')
  })

  it('读数不对时给统一原因', () => {
    expect(equipBlockReason(NaN, 10)).toBe('装备数据不对，先别穿')
    expect(equipBlockReason(10, -1)).toBe('装备数据不对，先别穿')
  })
})

describe('useBlockReason（直接使用）', () => {
  it('消耗品可以用', () => {
    expect(useBlockReason('consumable')).toBe('')
  })

  it('材料、五铢、装备各说明为什么不能直接用', () => {
    expect(useBlockReason('material')).toBe('材料不能直接用，留着打造')
    expect(useBlockReason('currency')).toBe('五铢不能用，留着买东西')
    expect(useBlockReason('equip')).toBe('这是装备，要穿戴，不是用')
  })

  it('读不出种类的格子给统一原因，不把原型键当种类', () => {
    expect(useBlockReason('unknown')).toBe('这格东西读不出来，先别点')
    expect(useBlockReason('toString')).toBe('这格东西读不出来，先别点')
  })
})
