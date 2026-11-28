import { describe, it, expect } from 'vitest'
import { SOCIABILITIES, sociabilityOf, sociabilityLine, sociabilityLevel, isSociable, sociabilityIds } from '../shared/social/npcSociability'

describe('NPC 合群', () => {
  it('每人都有合群记录', () => {
    for (const key of Object.keys(SOCIABILITIES)) {
      const v = sociabilityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sociabilityOf 返回副本，未知给 null', () => {
    const key = Object.keys(SOCIABILITIES)[0]
    const v = sociabilityOf(key)!
    v.text = '污染'
    expect(sociabilityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sociabilityOf(bad)).toBeNull()
      expect(sociabilityLine(bad)).toBe('')
      expect(sociabilityLevel(bad)).toBe(0)
      expect(isSociable(bad)).toBe(false)
    }
  })

  it('sociabilityIds 与表键一致', () => {
    expect(sociabilityIds()).toEqual(Object.keys(SOCIABILITIES))
  })

  it('sociabilityLevel / isSociable 一致', () => {
    for (const key of Object.keys(SOCIABILITIES)) expect(sociabilityLevel(key)).toBe(sociabilityOf(key)!.level)
    const hit = Object.keys(SOCIABILITIES).find((k) => sociabilityLevel(k) >= 7)!
    expect(isSociable(hit)).toBe(true)
    expect(isSociable('nope')).toBe(false)
  })

  it('sociabilityLine 含文字', () => {
    const key = Object.keys(SOCIABILITIES)[0]
    expect(sociabilityLine(key)).toContain(sociabilityOf(key)!.text)
  })
})
