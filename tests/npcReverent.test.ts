import { describe, it, expect } from 'vitest'
import { REVERENTS, reverentOf, reverentLine, reverentLevel, isReverent, reverentIds } from '../shared/social/npcReverent'

describe('NPC 恭敬', () => {
  it('每人都有恭敬记录', () => {
    for (const key of Object.keys(REVERENTS)) {
      const v = reverentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('reverentOf 返回副本，未知给 null', () => {
    const key = Object.keys(REVERENTS)[0]
    const v = reverentOf(key)!
    v.text = '污染'
    expect(reverentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(reverentOf(bad)).toBeNull()
      expect(reverentLine(bad)).toBe('')
      expect(reverentLevel(bad)).toBe(0)
      expect(isReverent(bad)).toBe(false)
    }
  })

  it('reverentIds 与表键一致', () => {
    expect(reverentIds()).toEqual(Object.keys(REVERENTS))
  })

  it('reverentLevel / isReverent 一致', () => {
    for (const key of Object.keys(REVERENTS)) expect(reverentLevel(key)).toBe(reverentOf(key)!.level)
    const hit = Object.keys(REVERENTS).find((k) => reverentLevel(k) >= 7)!
    expect(isReverent(hit)).toBe(true)
    expect(isReverent('nope')).toBe(false)
  })

  it('reverentLine 含文字', () => {
    const key = Object.keys(REVERENTS)[0]
    expect(reverentLine(key)).toContain(reverentOf(key)!.text)
  })
})
