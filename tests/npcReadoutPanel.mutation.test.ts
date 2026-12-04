import { describe, expect, it } from 'vitest'
import { READOUT_CYCLE_MS, readoutCycleIndex } from '../client/ui/npcReadoutPanel'

// 变异硬化：读数轮换按整周期向下取整，过了一个周期但未满下一个周期时仍停在第 1 条。
describe('npcReadoutPanel 变异硬化', () => {
  it('过了一个整周期但未满第二个周期时仍是第 1 条（向下取整）', () => {
    expect(readoutCycleIndex(READOUT_CYCLE_MS + 1)).toBe(1)
  })
})
