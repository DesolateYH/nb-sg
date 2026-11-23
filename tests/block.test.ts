import { describe, expect, it } from 'vitest'
import { blockChanceOf, resolveBlock, BLOCK_CHANCE_CAP } from '../shared/block'
import { ZERO_ATTRS } from '../shared/attrs'

const withStats = (tizhi: number, minjie: number) => ({ ...ZERO_ATTRS, tizhi, minjie })

describe('格挡：体质敏捷派生的概率减伤，注入 roll（demo 自创）', () => {
  it('格挡率 = 体质0.5% + 敏捷1%，封顶40%', () => {
    expect(blockChanceOf(ZERO_ATTRS)).toBe(0)
    expect(blockChanceOf(withStats(20, 5))).toBeCloseTo(0.15, 10)
    expect(blockChanceOf(withStats(1000, 1000))).toBe(BLOCK_CHANCE_CAP)
  })

  it('roll 小于格挡率时减伤，否则逐位不变', () => {
    expect(resolveBlock(100, 0.2, 0.4, 0.1)).toEqual({ damage: 60, blocked: true })
    expect(resolveBlock(100, 0.2, 0.4, 0.5)).toEqual({ damage: 100, blocked: false })
  })

  it('格挡倍率的浮点误差不吞掉整数结果（90×0.7 必须是 63）', () => {
    expect(resolveBlock(90, 1, 0.3, 0)).toEqual({ damage: 63, blocked: true })
    expect(resolveBlock(500, 1, 0.07, 0).damage).toBe(465)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(resolveBlock(Number.NaN, 0.2, 0.4, 0.1).damage).toBe(0)
    expect(resolveBlock(100, Number.NaN, 0.4, 0.1).damage).toBe(100)
    expect(resolveBlock(100, 0.2, 0.4, Number.NaN).damage).toBe(100)
    expect(resolveBlock(100, 0.2, 0.4, -1).damage).toBe(100)
    expect(blockChanceOf(null as never)).toBe(0)
  })
})
