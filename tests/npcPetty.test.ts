import { describe, it, expect } from 'vitest'
import { PETTIES, pettyOf, pettyLine, pettyLevel, isPetty, pettyIds } from '../shared/social/npcPetty'

describe('NPC 小气', () => {
  it('每人都有小气记录', () => {
    for (const key of Object.keys(PETTIES)) {
      const v = pettyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('pettyOf 返回副本，未知给 null', () => {
    const key = Object.keys(PETTIES)[0]
    const v = pettyOf(key)!
    v.text = '污染'
    expect(pettyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(pettyOf(bad)).toBeNull()
      expect(pettyLine(bad)).toBe('')
      expect(pettyLevel(bad)).toBe(0)
      expect(isPetty(bad)).toBe(false)
    }
  })

  it('pettyIds 与表键一致', () => {
    expect(pettyIds()).toEqual(Object.keys(PETTIES))
  })

  it('pettyLevel / isPetty 一致', () => {
    for (const key of Object.keys(PETTIES)) expect(pettyLevel(key)).toBe(pettyOf(key)!.level)
    const hit = Object.keys(PETTIES).find((k) => pettyLevel(k) >= 6)!
    expect(isPetty(hit)).toBe(true)
    expect(isPetty('nope')).toBe(false)
  })

  it('pettyLine 含文字', () => {
    const key = Object.keys(PETTIES)[0]
    expect(pettyLine(key)).toContain(pettyOf(key)!.text)
  })
})
