import { describe, it, expect } from 'vitest'
import { feeBandLabel } from '../shared/travel'
import { waystationOf, WAYSTATIONS } from '../shared/waystation'

describe('车费档位文案 feeBandLabel', () => {
  it('免费 / 溪谷 / 古迹 三档', () => {
    expect(feeBandLabel(0)).toBe('免费')
    expect(feeBandLabel(waystationOf('xigu1')!.fee)).toBe('溪谷')
    expect(feeBandLabel(waystationOf('guji1')!.fee)).toBe('古迹')
  })

  it('九座驿站的车费都能归入一个非空档位', () => {
    for (const w of WAYSTATIONS) {
      expect(feeBandLabel(w.fee).length, w.name).toBeGreaterThan(0)
    }
  })

  it('档位边界：0 免费，正数按阈值分档', () => {
    expect(feeBandLabel(1)).toBe('溪谷')
    expect(feeBandLabel(30)).toBe('溪谷')
    expect(feeBandLabel(59)).toBe('溪谷')
    expect(feeBandLabel(60)).toBe('古迹')
    expect(feeBandLabel(999)).toBe('古迹')
  })

  it('负数 / 非整数 / 非有限退化成免费，不产乱码', () => {
    expect(feeBandLabel(-5)).toBe('免费')
    expect(feeBandLabel(NaN)).toBe('免费')
    expect(feeBandLabel(Infinity)).toBe('免费')
    expect(feeBandLabel(12.7)).toBe('溪谷')
  })
})
