import { describe, it, expect } from 'vitest'
import { DILIGENTHANDS, diligentHandOf, diligentHandLine, diligentHandLevel, isDiligentHand, diligentHandIds } from '../shared/social/npcDiligentHand'

describe('NPC 勤快', () => {
  it('每人都有勤快记录', () => {
    for (const key of Object.keys(DILIGENTHANDS)) {
      const v = diligentHandOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('diligentHandOf 返回副本，未知给 null', () => {
    const key = Object.keys(DILIGENTHANDS)[0]
    const v = diligentHandOf(key)!
    v.text = '污染'
    expect(diligentHandOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(diligentHandOf(bad)).toBeNull()
      expect(diligentHandLine(bad)).toBe('')
      expect(diligentHandLevel(bad)).toBe(0)
      expect(isDiligentHand(bad)).toBe(false)
    }
  })

  it('diligentHandIds 与表键一致', () => {
    expect(diligentHandIds()).toEqual(Object.keys(DILIGENTHANDS))
  })

  it('diligentHandLevel / isDiligentHand 一致', () => {
    for (const key of Object.keys(DILIGENTHANDS)) expect(diligentHandLevel(key)).toBe(diligentHandOf(key)!.level)
    const hit = Object.keys(DILIGENTHANDS).find((k) => diligentHandLevel(k) >= 7)!
    expect(isDiligentHand(hit)).toBe(true)
    expect(isDiligentHand('nope')).toBe(false)
  })

  it('diligentHandLine 含文字', () => {
    const key = Object.keys(DILIGENTHANDS)[0]
    expect(diligentHandLine(key)).toContain(diligentHandOf(key)!.text)
  })
})
