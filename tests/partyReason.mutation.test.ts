import { describe, expect, it } from 'vitest'
import { inviteBlockReason } from '../client/ui/partyReason'

// 变异硬化：组队上限的下界 1（上限恰为 1 时仍按真实判满）、小于 1 的人数与上限的合法值，
// 以及空队判定只看人数为 0。
describe('partyReason 变异硬化', () => {
  it('队伍上限恰为 1 时，一人即满', () => {
    expect(inviteBlockReason(1, 1)).toBe('队伍满了（最多 1 人）')
  })

  it('小于 1 的人数与小数上限按真实值判定，不被当成坏读数', () => {
    expect(inviteBlockReason(0, 1.5)).toBe('')
    expect(inviteBlockReason(0.5, 4)).toBe('')
  })
})
