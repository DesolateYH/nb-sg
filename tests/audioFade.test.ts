import { describe, it, expect } from 'vitest'
import { fadeCurve, type FadeKind } from '../client/audio/fade'

const KINDS: FadeKind[] = ['linear', 'ease-in', 'ease-out', 'smooth']

describe('fadeCurve 淡入淡出曲线', () => {
  it('起止点固定：0 处为 0，走完整段为 1', () => {
    for (const kind of KINDS) {
      expect(fadeCurve(0, 1, kind)).toBe(0)
      expect(fadeCurve(1, 1, kind)).toBe(1)
      expect(fadeCurve(5, 1, kind)).toBe(1)
    }
  })

  it('中点的形状区分四种曲线', () => {
    expect(fadeCurve(0.5, 1, 'linear')).toBeCloseTo(0.5, 6)
    expect(fadeCurve(0.5, 1, 'ease-in')).toBeCloseTo(0.25, 6)
    expect(fadeCurve(0.5, 1, 'ease-out')).toBeCloseTo(0.75, 6)
    expect(fadeCurve(0.5, 1, 'smooth')).toBeCloseTo(0.5, 6)
  })

  it('每条曲线都单调不回退，且始终夹在 0..1', () => {
    for (const kind of KINDS) {
      let prev = -1
      for (let t = 0; t <= 1.0001; t += 0.01) {
        const v = fadeCurve(t, 1, kind)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
        expect(v).toBeGreaterThanOrEqual(prev)
        prev = v
      }
    }
  })

  it('smooth 在两端比 linear 更平 —— 接进环境音时不会有拐角爆音', () => {
    expect(fadeCurve(0.1, 1, 'smooth')).toBeLessThan(fadeCurve(0.1, 1, 'linear'))
    expect(fadeCurve(0.9, 1, 'smooth')).toBeGreaterThan(fadeCurve(0.9, 1, 'linear'))
  })

  it('坏输入有确定退化值：坏 elapsed 当 0，非正/坏 duration 当瞬时完成', () => {
    expect(fadeCurve(Number.NaN, 1, 'linear')).toBe(0)
    expect(fadeCurve(Infinity, 1, 'linear')).toBe(1)
    expect(fadeCurve(0.5, 0, 'linear')).toBe(1)
    expect(fadeCurve(0.5, -1, 'linear')).toBe(1)
    expect(fadeCurve(0.5, Number.NaN, 'linear')).toBe(1)
  })

  it('未知曲线名退化为 linear，不产出 NaN', () => {
    const v = fadeCurve(0.3, 1, 'ghost' as FadeKind)
    expect(v).toBeCloseTo(0.3, 6)
    expect(Number.isFinite(v)).toBe(true)
  })
})
