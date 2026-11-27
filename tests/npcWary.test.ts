import { describe, it, expect } from 'vitest'
import { WARIES, waryOf, waryLine, waryLevel, isWary, waryIds } from '../shared/social/npcWary'

describe('NPC 警惕', () => {
  it('每人都有警惕记录', () => {
    for (const key of Object.keys(WARIES)) {
      const v = waryOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('waryOf 返回副本，未知给 null', () => {
    const key = Object.keys(WARIES)[0]
    const v = waryOf(key)!
    v.text = '污染'
    expect(waryOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(waryOf(bad)).toBeNull()
      expect(waryLine(bad)).toBe('')
      expect(waryLevel(bad)).toBe(0)
      expect(isWary(bad)).toBe(false)
    }
  })

  it('waryIds 与表键一致', () => {
    expect(waryIds()).toEqual(Object.keys(WARIES))
  })

  it('waryLevel / isWary 一致', () => {
    for (const key of Object.keys(WARIES)) expect(waryLevel(key)).toBe(waryOf(key)!.level)
    const hit = Object.keys(WARIES).find((k) => waryLevel(k) >= 7)!
    expect(isWary(hit)).toBe(true)
    expect(isWary('nope')).toBe(false)
  })

  it('waryLine 含文字', () => {
    const key = Object.keys(WARIES)[0]
    expect(waryLine(key)).toContain(waryOf(key)!.text)
  })
})
