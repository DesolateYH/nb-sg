import { describe, it, expect } from 'vitest'
import { petExpPermille, petExpScaled } from '../shared/petOwnerCurve'

describe('petOwnerCurve 负无穷宠物等级同样落到折损下限', () => {
  it('宠物等级为 -Infinity 时千分比为下限 200', () => {
    expect(petExpPermille(Number.NEGATIVE_INFINITY, 10)).toBe(200)
  })

  it('折算经验：-Infinity 宠物等级只保留 20%', () => {
    expect(petExpScaled(100, Number.NEGATIVE_INFINITY, 10)).toBe(20)
  })
})
