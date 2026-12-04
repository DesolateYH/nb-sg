import { describe, it, expect } from 'vitest'
import { petExpPermille, petExpScaled } from '../shared/petOwnerCurve'

describe('petOwnerCurve 非有限宠物等级必须走折损下限（不能白拿满额经验）', () => {
  it('宠物等级为 Infinity 时千分比落到下限 200，而不是 1000', () => {
    expect(petExpPermille(Number.POSITIVE_INFINITY, 10)).toBe(200)
  })

  it('宠物等级为 NaN 同样落到下限 200', () => {
    expect(petExpPermille(Number.NaN, 10)).toBe(200)
  })

  it('折算经验：非有限宠物等级只保留下限 20%', () => {
    expect(petExpScaled(100, Number.POSITIVE_INFINITY, 10)).toBe(20)
  })

  it('有限宠物等级的既有行为不变（不超主人不打折）', () => {
    expect(petExpPermille(5, 10)).toBe(1000)
  })
})
