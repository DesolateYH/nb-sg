import { describe, it, expect } from 'vitest'
import {
  pitchForMaterial, MATERIAL_SEMITONES, type HitMaterial,
} from '../client/audio/pitch'

describe('pitchForMaterial 不同材质的音高', () => {
  it('金属清脆高于肉，石头沉闷低于肉', () => {
    const base = 300
    expect(pitchForMaterial(base, 'metal')).toBeGreaterThan(pitchForMaterial(base, 'flesh'))
    expect(pitchForMaterial(base, 'flesh')).toBeGreaterThan(pitchForMaterial(base, 'stone'))
    expect(pitchForMaterial(base, 'stone')).toBeGreaterThan(pitchForMaterial(base, 'cloth'))
  })

  it('偏移量按十二平均律精确换算', () => {
    expect(pitchForMaterial(440, 'metal')).toBeCloseTo(440 * Math.pow(2, 7 / 12), 6)
    expect(pitchForMaterial(440, 'flesh')).toBe(440)
  })

  it('未知材质与原型链键都当作无偏移，不抛错', () => {
    expect(pitchForMaterial(300, 'toString' as HitMaterial)).toBe(300)
    expect(pitchForMaterial(300, '__proto__' as HitMaterial)).toBe(300)
    expect(pitchForMaterial(300, 'ghost' as HitMaterial)).toBe(300)
  })

  it('材质表每个偏移都是有限数且在一个八度内', () => {
    for (const k of Object.keys(MATERIAL_SEMITONES) as HitMaterial[]) {
      const s = MATERIAL_SEMITONES[k]
      expect(Number.isFinite(s)).toBe(true)
      expect(Math.abs(s)).toBeLessThanOrEqual(12)
    }
  })

  it('非正/非有限基频退化为 0，超大有限基频也不溢出', () => {
    expect(pitchForMaterial(0, 'metal')).toBe(0)
    expect(pitchForMaterial(-1, 'metal')).toBe(0)
    expect(pitchForMaterial(Number.NaN, 'metal')).toBe(0)
    expect(Number.isFinite(pitchForMaterial(1e308, 'metal'))).toBe(true)
  })
})
