import { describe, expect, it } from 'vitest'
import { SOFT_CAP, softCapAttr, applySoftCaps } from '../shared/softCap'
import type { Attrs } from '../shared/attrs'

const a = (wuli: number, zhili: number, tizhi: number, minjie: number): Attrs =>
  ({ wuli, zhili, tizhi, minjie })

describe('属性软上限：越高收益递减（demo 自创）', () => {
  it('软上限内的属性逐位不变', () => {
    expect(softCapAttr(0)).toBe(0)
    expect(softCapAttr(50)).toBe(50)
    expect(softCapAttr(SOFT_CAP)).toBe(SOFT_CAP)
  })

  it('超出软上限的部分按半价折算', () => {
    expect(softCapAttr(SOFT_CAP + 20)).toBe(SOFT_CAP + 10)
    expect(softCapAttr(SOFT_CAP + 21)).toBe(SOFT_CAP + 10.5)
  })

  it('四属性逐条应用，未超的保持原值', () => {
    const r = applySoftCaps(a(SOFT_CAP + 40, 10, SOFT_CAP, 5))
    expect(r.wuli).toBe(SOFT_CAP + 20)
    expect(r.zhili).toBe(10)
    expect(r.tizhi).toBe(SOFT_CAP)
    expect(r.minjie).toBe(5)
  })

  it('脏输入不产 NaN / 负值', () => {
    expect(softCapAttr(Number.NaN)).toBe(0)
    expect(softCapAttr(-5)).toBe(0)
    expect(applySoftCaps(null as unknown as Attrs)).toEqual(a(0, 0, 0, 0))
  })
})
