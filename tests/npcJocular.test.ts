import { describe, it, expect } from 'vitest'
import { JOCULARS, jocularOf, jocularLine, jocularLevel, isJocular, jocularIds } from '../shared/social/npcJocular'

describe('NPC 诙谐', () => {
  it('每人都有诙谐记录', () => {
    for (const key of Object.keys(JOCULARS)) {
      const v = jocularOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('jocularOf 返回副本，未知给 null', () => {
    const key = Object.keys(JOCULARS)[0]
    const v = jocularOf(key)!
    v.text = '污染'
    expect(jocularOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(jocularOf(bad)).toBeNull()
      expect(jocularLine(bad)).toBe('')
      expect(jocularLevel(bad)).toBe(0)
      expect(isJocular(bad)).toBe(false)
    }
  })

  it('jocularIds 与表键一致', () => {
    expect(jocularIds()).toEqual(Object.keys(JOCULARS))
  })

  it('jocularLevel / isJocular 一致', () => {
    for (const key of Object.keys(JOCULARS)) expect(jocularLevel(key)).toBe(jocularOf(key)!.level)
    const hit = Object.keys(JOCULARS).find((k) => jocularLevel(k) >= 7)!
    expect(isJocular(hit)).toBe(true)
    expect(isJocular('nope')).toBe(false)
  })

  it('jocularLine 含文字', () => {
    const key = Object.keys(JOCULARS)[0]
    expect(jocularLine(key)).toContain(jocularOf(key)!.text)
  })
})
