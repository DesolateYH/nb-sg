import { describe, expect, it } from 'vitest'
import { petExpPermille, petExpScaled, petLevelCapOf } from '../shared/petOwnerCurve'

describe('petOwnerCurve 变异硬化：等级取整与非数字宠物等级', () => {
  it('主人等级小数向下取整（2.5 级主人的宠物上限是 2 级）', () => {
    expect(petLevelCapOf(2.5)).toBe(2)
  })

  it('宠物等级为 NaN 时按最不利下限计，非数字等级按 1 级计', () => {
    expect(petExpPermille(Number.NaN, 5)).toBe(200)
    expect(petExpPermille('3', 5)).toBe(1000)
  })

  it('宠物小数等级向下取整（3.5 级对 2 级主人超出 1 级，保留 900‰）', () => {
    expect(petExpPermille(3.5, 2)).toBe(900)
  })

  it('折算后经验向下取整（3 点 × 900‰ = 2.7 → 2 点）', () => {
    expect(petExpScaled(3, 3.5, 2)).toBe(2)
  })
})
