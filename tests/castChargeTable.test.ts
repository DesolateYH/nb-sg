import { describe, expect, it } from 'vitest'
import { castChargeTable, castAdviceLine } from '../shared/castChargeTable'

describe('castAdviceLine 蓄气提示一行', () => {
  it('有蓄气时写出满蓄秒数与倍率，无蓄气给出无需蓄气', () => {
    expect(castAdviceLine(0.6)).toBe('蓄满 0.6 秒伤害 ×1.3，半蓄 0.3 秒 ×1.15')
    expect(castAdviceLine(0)).toBe('无需蓄气')
    expect(castAdviceLine(NaN)).toBe('无需蓄气')
  })
})

describe('castChargeTable 蓄气分档', () => {
  it('蓄气招式给出 0、半程、满蓄三档，伤害随蓄气时长递增', () => {
    const rows = castChargeTable(0.6, 100)
    expect(rows.map((r) => r.seconds)[0]).toBe(0)
    expect(rows.map((r) => r.seconds)[1]).toBeCloseTo(0.3)
    expect(rows.map((r) => r.seconds)[2]).toBeCloseTo(0.6)
    expect(rows.map((r) => r.damage)).toEqual([100, 115, 130])
    expect(rows[2].mul).toBeCloseTo(1.3)
  })

  it('无蓄气只有一档，原伤害不变', () => {
    expect(castChargeTable(0, 100)).toEqual([{ seconds: 0, mul: 1, damage: 100 }])
    expect(castChargeTable(NaN, 100)).toEqual([{ seconds: 0, mul: 1, damage: 100 }])
  })

  it('非法基础伤害归零，不让 NaN 进表', () => {
    const rows = castChargeTable(0.6, NaN)
    expect(rows.every((r) => r.damage === 0)).toBe(true)
  })
})
