import { describe, expect, it } from 'vitest'
import { MISC_ORPHAN_CYCLE_MS, miscOrphanIndex } from '../client/ui/miscOrphanPanel'

// 变异硬化：轮换按整周期向下取整（8001ms 仍是第 1 个周期），坏时间退化为第 0 个周期。
describe('miscOrphanPanel 变异硬化', () => {
  it('过了一个整周期但未满第二个周期时仍在第 1 卷（向下取整）', () => {
    expect(MISC_ORPHAN_CYCLE_MS).toBe(8000)
    expect(miscOrphanIndex(0, 8001)).toBe(1)
  })

  it('时间为 NaN 时退化为第 0 个周期，落在第一卷', () => {
    expect(miscOrphanIndex(0, NaN)).toBe(0)
  })
})
