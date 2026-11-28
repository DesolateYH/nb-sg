import { describe, it, expect } from 'vitest'
import { NEGLECTFULS, neglectfulOf, neglectfulLine, neglectfulLevel, isNeglectful, neglectfulIds } from '../shared/social/npcNeglectful'

describe('NPC 失职', () => {
  it('每人都有失职记录', () => {
    for (const key of Object.keys(NEGLECTFULS)) {
      const v = neglectfulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('neglectfulOf 返回副本，未知给 null', () => {
    const key = Object.keys(NEGLECTFULS)[0]
    const v = neglectfulOf(key)!
    v.text = '污染'
    expect(neglectfulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(neglectfulOf(bad)).toBeNull()
      expect(neglectfulLine(bad)).toBe('')
      expect(neglectfulLevel(bad)).toBe(0)
      expect(isNeglectful(bad)).toBe(false)
    }
  })

  it('neglectfulIds 与表键一致', () => {
    expect(neglectfulIds()).toEqual(Object.keys(NEGLECTFULS))
  })

  it('neglectfulLevel / isNeglectful 一致', () => {
    for (const key of Object.keys(NEGLECTFULS)) expect(neglectfulLevel(key)).toBe(neglectfulOf(key)!.level)
    const hit = Object.keys(NEGLECTFULS).find((k) => neglectfulLevel(k) >= 6)!
    expect(isNeglectful(hit)).toBe(true)
    expect(isNeglectful('nope')).toBe(false)
  })

  it('neglectfulLine 含文字', () => {
    const key = Object.keys(NEGLECTFULS)[0]
    expect(neglectfulLine(key)).toContain(neglectfulOf(key)!.text)
  })
})
