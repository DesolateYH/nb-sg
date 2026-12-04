import { describe, expect, it } from 'vitest'
import { unequipBlockReason } from '../client/ui/bagReason'

/**
 * 「卸下」按钮的禁用原因。装备不可堆叠，脱下来要占一格；背包满时服务端会拒绝，
 * 所以按钮先灰掉并说明原因。判据与 server/net.ts 的 handleUnequip 一致。
 */
describe('unequipBlockReason（卸下装备）', () => {
  it('背包还有空格时可以卸下，返回空串', () => {
    expect(unequipBlockReason(0, 8)).toBe('')
    expect(unequipBlockReason(7, 8)).toBe('')
  })

  it('背包已满时说明脱不下来，并告诉玩家先腾一格', () => {
    expect(unequipBlockReason(8, 8)).toBe('背包已满，脱不下来：先腾出一格')
  })

  it('读数不对时给统一原因，不把 NaN 当成「有空格」放行', () => {
    const bad = '背包数据不对，先别卸'
    expect(unequipBlockReason(NaN, 8)).toBe(bad)
    expect(unequipBlockReason(3, Infinity)).toBe(bad)
    expect(unequipBlockReason(-1, 8)).toBe(bad)
  })
})
