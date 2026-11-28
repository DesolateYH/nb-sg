import { describe, it, expect } from 'vitest'
import { CRUELTIES, crueltyOf, crueltyLine, crueltyLevel, isCruel, crueltyIds } from '../shared/social/npcCruelty'

describe('NPC 残酷', () => {
  it('每人都有残酷记录', () => {
    for (const key of Object.keys(CRUELTIES)) {
      const v = crueltyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('crueltyOf 返回副本，未知给 null', () => {
    const key = Object.keys(CRUELTIES)[0]
    const v = crueltyOf(key)!
    v.text = '污染'
    expect(crueltyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(crueltyOf(bad)).toBeNull()
      expect(crueltyLine(bad)).toBe('')
      expect(crueltyLevel(bad)).toBe(0)
      expect(isCruel(bad)).toBe(false)
    }
  })

  it('crueltyIds 与表键一致', () => {
    expect(crueltyIds()).toEqual(Object.keys(CRUELTIES))
  })

  it('crueltyLevel / isCruel 一致', () => {
    for (const key of Object.keys(CRUELTIES)) expect(crueltyLevel(key)).toBe(crueltyOf(key)!.level)
    const hit = Object.keys(CRUELTIES).find((k) => crueltyLevel(k) >= 6)!
    expect(isCruel(hit)).toBe(true)
    expect(isCruel('nope')).toBe(false)
  })

  it('crueltyLine 含文字', () => {
    const key = Object.keys(CRUELTIES)[0]
    expect(crueltyLine(key)).toContain(crueltyOf(key)!.text)
  })
})
