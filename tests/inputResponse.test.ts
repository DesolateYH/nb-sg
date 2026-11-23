import { describe, expect, it } from 'vitest'
import {
  inputFreshness, predictivePhase,
} from '../client/ui/inputResponse'

describe('inputResponse 输入响应', () => {
  it('近期输入是新鲜的，给出年龄', () => {
    expect(inputFreshness(1000, 950, 200)).toEqual({ ageMs: 50, fresh: true })
  })

  it('超过最大年龄的输入是过期的', () => {
    expect(inputFreshness(1000, 750, 200)).toEqual({ ageMs: 250, fresh: false })
  })

  it('恰在年龄边界上仍算新鲜', () => {
    expect(inputFreshness(1000, 800, 200)).toEqual({ ageMs: 200, fresh: true })
  })

  it('时间戳比当前还新（时钟回拨）按刚发生处理', () => {
    expect(inputFreshness(1000, 1100, 200)).toEqual({ ageMs: 0, fresh: true })
  })

  it('坏时钟或坏上限退化成过期', () => {
    const stale = { ageMs: 0, fresh: false }
    expect(inputFreshness(NaN, 950, 200)).toEqual(stale)
    expect(inputFreshness(1000, NaN, 200)).toEqual(stale)
    expect(inputFreshness(1000, 950, -1)).toEqual(stale)
  })

  it('无提前量时预测相位就是真实进度', () => {
    expect(predictivePhase(0.35, 0.35, 0)).toBe(0)
    expect(predictivePhase(0, 0.35, 0)).toBe(1)
  })

  it('提前量让挥击相位往前走一段，补偿网络延迟', () => {
    expect(predictivePhase(0.35, 0.35, 100)).toBeCloseTo(1 - 0.25 / 0.35, 10)
  })

  it('提前量不会把相位推出 0..1', () => {
    expect(predictivePhase(0.05, 0.35, 200)).toBe(1)
    expect(predictivePhase(0.35, 0.35, 1000)).toBe(1)
  })

  it('负提前量与坏输入退化为不提前', () => {
    expect(predictivePhase(0.35, 0.35, -100)).toBe(0)
    expect(predictivePhase(NaN, 0.35, 100)).toBe(0)
    expect(predictivePhase(0.35, 0, 100)).toBe(0)
  })
})
