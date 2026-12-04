import { describe, expect, it } from 'vitest'
import { layerEntryLevel, layerHpMul } from '../shared/dungeonLayers'

describe('dungeonLayers 变异硬化', () => {
  it('层号为小数时向下取整：1.5 层与第 1 层同倍率', () => {
    expect(layerHpMul(1.5)).toBe(layerHpMul(1))
  })

  it('入口等级为小数时向下取整：2.5 级按 2 级起算', () => {
    expect(layerEntryLevel(2.5, 1)).toBe(2)
  })

  it('入口等级恰为 1 时按 1 起算，不被当成非法值归零', () => {
    expect(layerEntryLevel(1, 1)).toBe(1)
  })

  it('入口等级为 NaN 或无穷时按 0 起算，不能变成 1 或无穷', () => {
    expect(layerEntryLevel(Number.NaN, 1)).toBe(0)
    expect(layerEntryLevel(Number.POSITIVE_INFINITY, 1)).toBe(0)
  })
})
