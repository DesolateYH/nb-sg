import { describe, it, expect } from 'vitest'
import { WITTIES, wittyOf, wittyLine, wittyLevel, isWitty, wittyIds } from '../shared/social/npcWitty'

describe('NPC 机智', () => {
  it('每人都有机智记录', () => {
    for (const key of Object.keys(WITTIES)) {
      const v = wittyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('wittyOf 返回副本，未知给 null', () => {
    const key = Object.keys(WITTIES)[0]
    const v = wittyOf(key)!
    v.text = '污染'
    expect(wittyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(wittyOf(bad)).toBeNull()
      expect(wittyLine(bad)).toBe('')
      expect(wittyLevel(bad)).toBe(0)
      expect(isWitty(bad)).toBe(false)
    }
  })

  it('wittyIds 与表键一致', () => {
    expect(wittyIds()).toEqual(Object.keys(WITTIES))
  })

  it('wittyLevel / isWitty 一致', () => {
    for (const key of Object.keys(WITTIES)) expect(wittyLevel(key)).toBe(wittyOf(key)!.level)
    const hit = Object.keys(WITTIES).find((k) => wittyLevel(k) >= 7)!
    expect(isWitty(hit)).toBe(true)
    expect(isWitty('nope')).toBe(false)
  })

  it('wittyLine 含文字', () => {
    const key = Object.keys(WITTIES)[0]
    expect(wittyLine(key)).toContain(wittyOf(key)!.text)
  })
})
