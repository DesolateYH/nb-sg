import { describe, expect, it } from 'vitest'
import { QUALITY_ORDER, qualityMultiplier, applyQuality } from '../shared/equipQuality'

describe('装备品质档：官方白→红七档的 demo 缩放', () => {
  it('七档顺序与官方品质体系一致', () => {
    expect(QUALITY_ORDER).toEqual(['white', 'green', 'blue', 'purple', 'yellow', 'orange', 'red'])
  })

  it('倍率逐档递增', () => {
    for (let i = 1; i < QUALITY_ORDER.length; i++) {
      expect(qualityMultiplier(QUALITY_ORDER[i])).toBeGreaterThan(qualityMultiplier(QUALITY_ORDER[i - 1]))
    }
  })

  it('白装倍率 1，属性逐位不变；紫装按倍率放大并向下取整', () => {
    const bonus = { wuli: 9, zhili: 0, tizhi: 14, minjie: 2 }
    expect(applyQuality(bonus, 'white')).toEqual(bonus)
    const purple = applyQuality(bonus, 'purple')
    expect(purple.wuli).toBeGreaterThan(9)
    expect(purple.tizhi).toBeGreaterThan(14)
    expect(Number.isInteger(purple.wuli)).toBe(true)
  })

  it('未知品质与脏输入按白装处理，不抛错不产 NaN', () => {
    expect(qualityMultiplier('legendary' as never)).toBe(1)
    expect(applyQuality(bonusOf(Number.NaN), 'red')).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(applyQuality(null as never, 'red')).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })
})

function bonusOf(wuli: number) {
  return { wuli, zhili: 0, tizhi: 0, minjie: 0 }
}
