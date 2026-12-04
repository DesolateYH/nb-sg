import { describe, expect, it } from 'vitest'
import { equipBlockReason, unequipBlockReason } from '../client/ui/bagReason'

describe('背包禁用原因 — 变异硬化（边界守卫）', () => {
  it('0 级要求是合法读数：等级 1 穿 0 级装备可以穿，不被当成坏读数', () => {
    expect(equipBlockReason(1, 0)).toBe('')
  })

  it('背包总格数为 0 是坏读数，不被当成「背包已满」', () => {
    expect(unequipBlockReason(0, 0)).toBe('背包读数不对，先别卸')
  })
})
