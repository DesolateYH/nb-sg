import { describe, expect, it } from 'vitest'
import { bambooCulms } from '../client/render/bambooLayout'

describe('bambooLayout 变异硬化：幼竹判定的边界', () => {
  it('幼竹判定是严格小于 0.25：恰好 0.25 不算幼竹', () => {
    // 常量随机源：每一根都取同一个 rng 值
    expect(bambooCulms(0, 0, 40, 100, () => 0.25).some((c) => c.young)).toBe(false)
    expect(bambooCulms(0, 0, 40, 100, () => 0.2499).every((c) => c.young)).toBe(true)
  })
})
