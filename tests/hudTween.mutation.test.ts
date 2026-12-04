import { describe, expect, it } from 'vitest'
import { approachNumber, hudReadout } from '../client/ui/hudTween'

describe('HUD 补间 — 变异硬化（吸附阈值与最小步长不越过目标）', () => {
  it('差值恰为半个单位时不吸附，仍按半衰期走一步（吸附阈值是严格小于 0.5）', () => {
    expect(approachNumber(10, 10.5, 110)).toBe(10.25)
  })

  it('dt 为 0 时不推进（不因吸附分支直接跳到目标）', () => {
    expect(approachNumber(10, 10.2, 0)).toBe(10)
  })

  it('起点与终点都是坏值时退化为 0，不退化成 1', () => {
    expect(approachNumber(Number.NaN, Number.NaN, 110)).toBe(0)
  })

  it('浮点尾数让 k=1 时的下一值略超目标，仍夹在目标上，不越过', () => {
    expect(approachNumber(0.33299999999999996, 2.39, 1e12)).toBe(2.39)
  })

  it('差值小于最小步长时，读数不越过目标（最小步长按剩余距离封顶）', () => {
    const v = hudReadout(10, 10.1, 16.7)
    expect(v).toBeLessThanOrEqual(10.1)
    expect(v).toBeGreaterThan(10)
  })
})
