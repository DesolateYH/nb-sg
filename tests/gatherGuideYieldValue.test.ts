import { describe, it, expect } from 'vitest'
import * as gg from '../shared/gatherGuide'

describe('gatherGuide.gatherYieldValue', () => {
  it('computes expected buyback value per gather node (avg count × buyback)', () => {
    // 一次收 GATHER_MIN..MAX (1..3) 个，期望 2 个；竹笋回收 10 → 每处 20
    expect(gg.gatherYieldValue('zhusun')).toBe(20)
    // 赤铁矿回收 55 → 每处 110
    expect(gg.gatherYieldValue('chitiekuang')).toBe(110)
  })

  it('returns 0 for non-gatherable / unknown / bad ids', () => {
    expect(gg.gatherYieldValue('diaopi')).toBe(0) // 掉落材料，不是采集物
    expect(gg.gatherYieldValue('toString' as never)).toBe(0)
    expect(gg.gatherYieldValue(undefined as never)).toBe(0)
  })
})
