import { describe, it, expect } from 'vitest'
import { R8D2804, r8d2804Of, r8d2804Line, r8d2804Level, isR8D2804, r8d2804Ids } from '../shared/social/npcR8d2804'

describe('NPC 伶俐肃', () => {
  it('每人都有伶俐肃记录', () => {
    for (const key of Object.keys(R8D2804)) {
      const v = r8d2804Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2804Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2804)[0]
    const v = r8d2804Of(key)!
    v.text = '污染'
    expect(r8d2804Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2804Of(bad)).toBeNull()
      expect(r8d2804Line(bad)).toBe('')
      expect(r8d2804Level(bad)).toBe(0)
      expect(isR8D2804(bad)).toBe(false)
    }
  })

  it('r8d2804Ids 与表键一致', () => {
    expect(r8d2804Ids()).toEqual(Object.keys(R8D2804))
  })

  it('r8d2804Level / isR8D2804 一致', () => {
    for (const key of Object.keys(R8D2804)) expect(r8d2804Level(key)).toBe(r8d2804Of(key)!.level)
    const hit = Object.keys(R8D2804).find((k) => r8d2804Level(k) >= 4)!
    expect(isR8D2804(hit)).toBe(true)
    expect(isR8D2804('nope')).toBe(false)
  })

  it('r8d2804Line 含文字', () => {
    const key = Object.keys(R8D2804)[0]
    expect(r8d2804Line(key)).toContain(r8d2804Of(key)!.text)
  })
})
