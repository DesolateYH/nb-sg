import { describe, it, expect } from 'vitest'
import { DILIGENCESTUDIES, diligenceStudyOf, diligenceStudyLine, diligenceStudyLevel, isStudious, diligenceStudyIds } from '../shared/social/npcDiligenceStudy'

describe('NPC 钻研', () => {
  it('每人都有钻研记录', () => {
    for (const key of Object.keys(DILIGENCESTUDIES)) {
      const v = diligenceStudyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('diligenceStudyOf 返回副本，未知给 null', () => {
    const key = Object.keys(DILIGENCESTUDIES)[0]
    const v = diligenceStudyOf(key)!
    v.text = '污染'
    expect(diligenceStudyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(diligenceStudyOf(bad)).toBeNull()
      expect(diligenceStudyLine(bad)).toBe('')
      expect(diligenceStudyLevel(bad)).toBe(0)
      expect(isStudious(bad)).toBe(false)
    }
  })

  it('diligenceStudyIds 与表键一致', () => {
    expect(diligenceStudyIds()).toEqual(Object.keys(DILIGENCESTUDIES))
  })

  it('diligenceStudyLevel / isStudious 一致', () => {
    for (const key of Object.keys(DILIGENCESTUDIES)) expect(diligenceStudyLevel(key)).toBe(diligenceStudyOf(key)!.level)
    const hit = Object.keys(DILIGENCESTUDIES).find((k) => diligenceStudyLevel(k) >= 7)!
    expect(isStudious(hit)).toBe(true)
    expect(isStudious('nope')).toBe(false)
  })

  it('diligenceStudyLine 含文字', () => {
    const key = Object.keys(DILIGENCESTUDIES)[0]
    expect(diligenceStudyLine(key)).toContain(diligenceStudyOf(key)!.text)
  })
})
