import { describe, it, expect } from 'vitest'
import { DILIGENCES, diligenceOf, diligenceLine, diligenceLevel, isDiligent, diligenceIds } from '../shared/social/npcDiligence'

describe('NPC 勤勉', () => {
  it('每人都有勤勉记录', () => {
    for (const key of Object.keys(DILIGENCES)) {
      const v = diligenceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('diligenceOf 返回副本，未知给 null', () => {
    const key = Object.keys(DILIGENCES)[0]
    const v = diligenceOf(key)!
    v.text = '污染'
    expect(diligenceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(diligenceOf(bad)).toBeNull()
      expect(diligenceLine(bad)).toBe('')
      expect(diligenceLevel(bad)).toBe(0)
      expect(isDiligent(bad)).toBe(false)
    }
  })

  it('diligenceIds 与表键一致', () => {
    expect(diligenceIds()).toEqual(Object.keys(DILIGENCES))
  })

  it('diligenceLevel / isDiligent 一致', () => {
    for (const key of Object.keys(DILIGENCES)) expect(diligenceLevel(key)).toBe(diligenceOf(key)!.level)
    const hit = Object.keys(DILIGENCES).find((k) => diligenceLevel(k) >= 7)!
    expect(isDiligent(hit)).toBe(true)
    expect(isDiligent('nope')).toBe(false)
  })

  it('diligenceLine 含文字', () => {
    const key = Object.keys(DILIGENCES)[0]
    expect(diligenceLine(key)).toContain(diligenceOf(key)!.text)
  })
})
