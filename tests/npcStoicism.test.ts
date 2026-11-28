import { describe, it, expect } from 'vitest'
import { STOICISMS, stoicismOf, stoicismLine, stoicismLevel, isStoic, stoicismIds } from '../shared/social/npcStoicism'

describe('NPC 坚忍', () => {
  it('每人都有坚忍记录', () => {
    for (const key of Object.keys(STOICISMS)) {
      const v = stoicismOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('stoicismOf 返回副本，未知给 null', () => {
    const key = Object.keys(STOICISMS)[0]
    const v = stoicismOf(key)!
    v.text = '污染'
    expect(stoicismOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(stoicismOf(bad)).toBeNull()
      expect(stoicismLine(bad)).toBe('')
      expect(stoicismLevel(bad)).toBe(0)
      expect(isStoic(bad)).toBe(false)
    }
  })

  it('stoicismIds 与表键一致', () => {
    expect(stoicismIds()).toEqual(Object.keys(STOICISMS))
  })

  it('stoicismLevel / isStoic 一致', () => {
    for (const key of Object.keys(STOICISMS)) expect(stoicismLevel(key)).toBe(stoicismOf(key)!.level)
    const hit = Object.keys(STOICISMS).find((k) => stoicismLevel(k) >= 7)!
    expect(isStoic(hit)).toBe(true)
    expect(isStoic('nope')).toBe(false)
  })

  it('stoicismLine 含文字', () => {
    const key = Object.keys(STOICISMS)[0]
    expect(stoicismLine(key)).toContain(stoicismOf(key)!.text)
  })
})
