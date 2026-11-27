import { describe, it, expect } from 'vitest'
import {
  PACE_CURVE, paceAt, paceText, isFastSegment, paceMax, paceSegments,
} from '../shared/dialogueview/dialoguePaceCurve'

describe('语速曲线', () => {
  it('曲线分段非空且速度为正', () => {
    expect(PACE_CURVE.length).toBeGreaterThan(0)
    for (const s of PACE_CURVE) {
      expect(s.speed).toBeGreaterThan(0)
      expect(s.label.length).toBeGreaterThan(0)
    }
  })

  it('paceAt 按话语进度落段，坏进度退首段', () => {
    expect(paceAt(0)).toBe(PACE_CURVE[0].speed)
    expect(paceAt(1)).toBe(PACE_CURVE[PACE_CURVE.length - 1].speed)
    for (const bad of [NaN, -0.1, 1.1, Infinity, 'x', null] as any[]) {
      expect(paceAt(bad)).toBe(PACE_CURVE[0].speed)
    }
  })

  it('paceMax 是最大速度', () => {
    expect(paceMax()).toBe(Math.max(...PACE_CURVE.map((s) => s.speed)))
  })

  it('paceSegments 列全部段，paceText 非空', () => {
    expect(paceSegments()).toBe(PACE_CURVE.length)
    expect(paceText(0).length).toBeGreaterThan(0)
  })

  it('isFastSegment 只认快速段', () => {
    const fast = PACE_CURVE.find((s) => s.speed >= 3)!
    const start = fast.start
    expect(isFastSegment(start)).toBe(true)
    expect(isFastSegment(NaN)).toBe(false)
  })
})
