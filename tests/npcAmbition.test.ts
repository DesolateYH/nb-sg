import { describe, it, expect } from 'vitest'
import { AMBITIONS, ambitionOf, ambitionLine, ambitionLevel, isAmbitious, ambitionIds } from '../shared/social/npcAmbition'

describe('NPC 野心', () => {
  it('每人都有野心记录', () => {
    for (const key of Object.keys(AMBITIONS)) {
      const v = ambitionOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('ambitionOf 返回副本，未知给 null', () => {
    const key = Object.keys(AMBITIONS)[0]
    const v = ambitionOf(key)!
    v.text = '污染'
    expect(ambitionOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(ambitionOf(bad)).toBeNull()
      expect(ambitionLine(bad)).toBe('')
      expect(ambitionLevel(bad)).toBe(0)
      expect(isAmbitious(bad)).toBe(false)
    }
  })

  it('ambitionIds 与表键一致', () => {
    expect(ambitionIds()).toEqual(Object.keys(AMBITIONS))
  })

  it('ambitionLevel / isAmbitious 一致', () => {
    for (const key of Object.keys(AMBITIONS)) expect(ambitionLevel(key)).toBe(ambitionOf(key)!.level)
    const hit = Object.keys(AMBITIONS).find((k) => ambitionLevel(k) >= 7)!
    expect(isAmbitious(hit)).toBe(true)
    expect(isAmbitious('nope')).toBe(false)
  })

  it('ambitionLine 含文字', () => {
    const key = Object.keys(AMBITIONS)[0]
    expect(ambitionLine(key)).toContain(ambitionOf(key)!.text)
  })
})
