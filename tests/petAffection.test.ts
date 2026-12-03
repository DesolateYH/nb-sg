import { describe, it, expect } from 'vitest'
import {
  PET_AFFECTION_MAX, clampAffection, addAffection, affectionTierOf, affectionDecay,
} from '../shared/petAffection'

describe('petAffection 宠物亲密度（demo 自创数值）', () => {
  it('clampAffection 夹到 [0,1000]，小数取整，非有限按 0', () => {
    expect(clampAffection(1500)).toBe(PET_AFFECTION_MAX)
    expect(clampAffection(-3)).toBe(0)
    expect(clampAffection(Number.NaN)).toBe(0)
    expect(clampAffection(12.7)).toBe(12)
  })

  it('addAffection 累加后夹回上限；负数与非有限增量忽略', () => {
    expect(addAffection(95, 10)).toBe(105)
    expect(addAffection(995, 20)).toBe(PET_AFFECTION_MAX)
    expect(addAffection(50, -5)).toBe(50)
    expect(addAffection(50, Number.NaN)).toBe(50)
  })

  it('亲密度分四档：生疏 0 / 相熟 100 / 亲近 300 / 挚爱 600', () => {
    expect(affectionTierOf(0)).toEqual({ index: 0, name: '生疏' })
    expect(affectionTierOf(99)).toEqual({ index: 0, name: '生疏' })
    expect(affectionTierOf(100)).toEqual({ index: 1, name: '相熟' })
    expect(affectionTierOf(299)).toEqual({ index: 1, name: '相熟' })
    expect(affectionTierOf(300)).toEqual({ index: 2, name: '亲近' })
    expect(affectionTierOf(600)).toEqual({ index: 3, name: '挚爱' })
    expect(affectionTierOf(PET_AFFECTION_MAX)).toEqual({ index: 3, name: '挚爱' })
  })

  it('闲置超过 1 天后，每多一天扣 5；第一天宽限不扣', () => {
    expect(affectionDecay(100, 1)).toBe(100)
    expect(affectionDecay(100, 3)).toBe(90) // 3 天闲置 - 宽限 1 天 = 2 天 × 5
    expect(affectionDecay(3, 10)).toBe(0) // 扣到底封顶在 0
  })

  it('闲置天数非有限或越界负数时不扣，只做夹值', () => {
    expect(affectionDecay(100, Number.NaN)).toBe(100)
    expect(affectionDecay(100, -20)).toBe(100)
    expect(affectionDecay(1e6, 0)).toBe(PET_AFFECTION_MAX)
  })
})
