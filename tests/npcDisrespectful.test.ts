import { describe, it, expect } from 'vitest'
import { DISRESPECTFULS, disrespectfulOf, disrespectfulLine, disrespectfulLevel, isDisrespectful, disrespectfulIds } from '../shared/social/npcDisrespectful'

describe('NPC 无礼', () => {
  it('每人都有无礼记录', () => {
    for (const key of Object.keys(DISRESPECTFULS)) {
      const v = disrespectfulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('disrespectfulOf 返回副本，未知给 null', () => {
    const key = Object.keys(DISRESPECTFULS)[0]
    const v = disrespectfulOf(key)!
    v.text = '污染'
    expect(disrespectfulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(disrespectfulOf(bad)).toBeNull()
      expect(disrespectfulLine(bad)).toBe('')
      expect(disrespectfulLevel(bad)).toBe(0)
      expect(isDisrespectful(bad)).toBe(false)
    }
  })

  it('disrespectfulIds 与表键一致', () => {
    expect(disrespectfulIds()).toEqual(Object.keys(DISRESPECTFULS))
  })

  it('disrespectfulLevel / isDisrespectful 一致', () => {
    for (const key of Object.keys(DISRESPECTFULS)) expect(disrespectfulLevel(key)).toBe(disrespectfulOf(key)!.level)
    const hit = Object.keys(DISRESPECTFULS).find((k) => disrespectfulLevel(k) >= 6)!
    expect(isDisrespectful(hit)).toBe(true)
    expect(isDisrespectful('nope')).toBe(false)
  })

  it('disrespectfulLine 含文字', () => {
    const key = Object.keys(DISRESPECTFULS)[0]
    expect(disrespectfulLine(key)).toContain(disrespectfulOf(key)!.text)
  })
})
