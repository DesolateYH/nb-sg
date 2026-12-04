import { describe, expect, it } from 'vitest'
import { ZERO_ATTRS } from '../shared/attrs'
import { QUALITY_ORDER, applyQuality, qualityMultiplier } from '../shared/equipQuality'

const top = QUALITY_ORDER[QUALITY_ORDER.length - 1]

describe('equipQuality 变异硬化', () => {
  it('白装 1 倍：属性 1 点仍为 1 点，不被当成非正数归零', () => {
    expect(applyQuality({ ...ZERO_ATTRS, wuli: 1 }, QUALITY_ORDER[0]).wuli).toBe(1)
  })

  it('负数与字符串属性按 0 处理，不被放大成正加成', () => {
    expect(applyQuality({ ...ZERO_ATTRS, wuli: -5 }, top).wuli).toBe(0)
    expect(applyQuality({ ...ZERO_ATTRS, wuli: '5' as unknown as number }, top).wuli).toBe(0)
  })

  it('小数结果向下取整：3 点绿装 3×1.15 = 3.45 写作 3，不进位成 4', () => {
    expect(applyQuality({ ...ZERO_ATTRS, wuli: 3 }, 'green').wuli).toBe(3)
    expect(Math.floor(3 * qualityMultiplier('green'))).toBe(3)
  })

  it('放大溢出为无穷的属性归零，而不是写出 1', () => {
    expect(applyQuality({ ...ZERO_ATTRS, wuli: Number.MAX_VALUE }, top).wuli).toBe(0)
  })
})
