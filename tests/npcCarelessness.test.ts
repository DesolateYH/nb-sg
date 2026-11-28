import { describe, it, expect } from 'vitest'
import { CARELESSNESS, carelessnessOf, carelessnessLine, carelessnessLevel, isCareless, carelessnessIds } from '../shared/social/npcCarelessness'

describe('NPC 粗心', () => {
  it('每人都有粗心记录', () => {
    for (const key of Object.keys(CARELESSNESS)) {
      const v = carelessnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('carelessnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(CARELESSNESS)[0]
    const v = carelessnessOf(key)!
    v.text = '污染'
    expect(carelessnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(carelessnessOf(bad)).toBeNull()
      expect(carelessnessLine(bad)).toBe('')
      expect(carelessnessLevel(bad)).toBe(0)
      expect(isCareless(bad)).toBe(false)
    }
  })

  it('carelessnessIds 与表键一致', () => {
    expect(carelessnessIds()).toEqual(Object.keys(CARELESSNESS))
  })

  it('carelessnessLevel / isCareless 一致', () => {
    for (const key of Object.keys(CARELESSNESS)) expect(carelessnessLevel(key)).toBe(carelessnessOf(key)!.level)
    const hit = Object.keys(CARELESSNESS).find((k) => carelessnessLevel(k) >= 6)!
    expect(isCareless(hit)).toBe(true)
    expect(isCareless('nope')).toBe(false)
  })

  it('carelessnessLine 含文字', () => {
    const key = Object.keys(CARELESSNESS)[0]
    expect(carelessnessLine(key)).toContain(carelessnessOf(key)!.text)
  })
})
