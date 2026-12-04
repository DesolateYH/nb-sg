import { describe, expect, it } from 'vitest'
import { dotTickCountOf, dotTotalOf } from '../shared/dotTotal'
import { type StatusApply } from '../shared/status'

const apply = (id: string, duration: number, mag: number): StatusApply =>
  ({ id, duration, mag }) as unknown as StatusApply

describe('dotTotal 变异硬化', () => {
  it('时长为无穷或 NaN 的跳数为 0，不能变成 Infinity/NaN', () => {
    expect(dotTickCountOf(Number.POSITIVE_INFINITY, 3)).toBe(0)
    expect(dotTickCountOf(Number.NaN, 3)).toBe(0)
  })

  it('时长按跳间隔向下取整，半跳不计：1 秒、间隔 0.5 秒为 2 跳', () => {
    expect(dotTickCountOf(1, 0.5)).toBe(2)
  })

  it('间隔为 0、NaN 时跳数为 0；间隔恰为 1 秒仍然正常计跳', () => {
    expect(dotTickCountOf(9, 0)).toBe(0)
    expect(dotTickCountOf(9, Number.NaN)).toBe(0)
    expect(dotTickCountOf(9, 1)).toBe(9)
  })

  it('null 与非对象（即便带 id、mag）的 apply 返回 0，不抛错', () => {
    expect(dotTotalOf(null as unknown as StatusApply)).toBe(0)
    const fn = Object.assign(() => 0, { id: 'zhuihun', duration: 9, mag: 5 }) as unknown as StatusApply
    expect(dotTotalOf(fn)).toBe(0)
  })

  it('非持续伤害（回复类）即使带有间隔也返回 0', () => {
    expect(dotTotalOf(apply('zaisheng', 9, 5))).toBe(0)
  })

  it('幅度为 NaN 或溢出为无穷的总量返回 0', () => {
    expect(dotTotalOf(apply('zhuihun', 9, Number.NaN))).toBe(0)
    expect(dotTotalOf(apply('zhuihun', 9, Number.MAX_VALUE))).toBe(0)
  })
})
