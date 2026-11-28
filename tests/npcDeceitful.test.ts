import { describe, it, expect } from 'vitest'
import { DECEITFULS, deceitfulOf, deceitfulLine, deceitfulLevel, isDeceitful, deceitfulIds } from '../shared/social/npcDeceitful'

describe('NPC 欺瞒', () => {
  it('每人都有欺瞒记录', () => {
    for (const key of Object.keys(DECEITFULS)) {
      const v = deceitfulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('deceitfulOf 返回副本，未知给 null', () => {
    const key = Object.keys(DECEITFULS)[0]
    const v = deceitfulOf(key)!
    v.text = '污染'
    expect(deceitfulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(deceitfulOf(bad)).toBeNull()
      expect(deceitfulLine(bad)).toBe('')
      expect(deceitfulLevel(bad)).toBe(0)
      expect(isDeceitful(bad)).toBe(false)
    }
  })

  it('deceitfulIds 与表键一致', () => {
    expect(deceitfulIds()).toEqual(Object.keys(DECEITFULS))
  })

  it('deceitfulLevel / isDeceitful 一致', () => {
    for (const key of Object.keys(DECEITFULS)) expect(deceitfulLevel(key)).toBe(deceitfulOf(key)!.level)
    const hit = Object.keys(DECEITFULS).find((k) => deceitfulLevel(k) >= 6)!
    expect(isDeceitful(hit)).toBe(true)
    expect(isDeceitful('nope')).toBe(false)
  })

  it('deceitfulLine 含文字', () => {
    const key = Object.keys(DECEITFULS)[0]
    expect(deceitfulLine(key)).toContain(deceitfulOf(key)!.text)
  })
})
