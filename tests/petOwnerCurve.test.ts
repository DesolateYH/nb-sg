import { describe, it, expect } from 'vitest'
import { petLevelCapOf, petExpPermille, petExpScaled } from '../shared/petOwnerCurve'
import { PET_MAX_LEVEL } from '../shared/pet'

describe('petOwnerCurve 宠物与主人等级的成长曲线（demo 自创数值）', () => {
  it('宠物等级上限跟随主人等级，夹在 [1, PET_MAX_LEVEL]，非有限按 1 级', () => {
    expect(petLevelCapOf(1)).toBe(1)
    expect(petLevelCapOf(12)).toBe(12)
    expect(petLevelCapOf(99)).toBe(PET_MAX_LEVEL)
    expect(petLevelCapOf(0)).toBe(1)
    expect(petLevelCapOf(Number.NaN)).toBe(1)
  })

  it('宠物不超过主人等级时经验不打折；每超一级扣 10%，最低 20%', () => {
    expect(petExpPermille(5, 10)).toBe(1000)
    expect(petExpPermille(10, 10)).toBe(1000)
    expect(petExpPermille(11, 10)).toBe(900)
    expect(petExpPermille(13, 10)).toBe(700)
    expect(petExpPermille(30, 10)).toBe(200)
  })

  it('主人等级非有限按 1 级算，宠物 2 级即超出一级', () => {
    expect(petExpPermille(2, Number.NaN)).toBe(900)
  })

  it('经验按千分比折算，先取整再乘，结果不超过原值', () => {
    expect(petExpScaled(100, 10, 10)).toBe(100)
    expect(petExpScaled(100, 13, 10)).toBe(70)
    expect(petExpScaled(100, 30, 1)).toBe(20)
    expect(petExpScaled(1.9, 5, 10)).toBe(1)
  })

  it('经验非正或非有限时给 0；超大经验封顶在 1e9 再折算', () => {
    expect(petExpScaled(-5, 10, 10)).toBe(0)
    expect(petExpScaled(Number.NaN, 10, 10)).toBe(0)
    expect(petExpScaled(Infinity, 1, 10)).toBe(1_000_000_000)
  })
})
