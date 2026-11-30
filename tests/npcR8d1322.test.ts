import { describe, it, expect } from 'vitest'
import { R8D1322, r8d1322Of, r8d1322Line, r8d1322Level, isR8D1322, r8d1322Ids } from '../shared/social/npcR8d1322'

describe('NPC 严谨念', () => {
  it('每人都有严谨念记录', () => {
    for (const key of Object.keys(R8D1322)) {
      const v = r8d1322Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1322Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1322)[0]
    const v = r8d1322Of(key)!
    v.text = '污染'
    expect(r8d1322Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1322Of(bad)).toBeNull()
      expect(r8d1322Line(bad)).toBe('')
      expect(r8d1322Level(bad)).toBe(0)
      expect(isR8D1322(bad)).toBe(false)
    }
  })

  it('r8d1322Ids 与表键一致', () => {
    expect(r8d1322Ids()).toEqual(Object.keys(R8D1322))
  })

  it('r8d1322Level / isR8D1322 一致', () => {
    for (const key of Object.keys(R8D1322)) expect(r8d1322Level(key)).toBe(r8d1322Of(key)!.level)
    const hit = Object.keys(R8D1322).find((k) => r8d1322Level(k) >= 2)!
    expect(isR8D1322(hit)).toBe(true)
    expect(isR8D1322('nope')).toBe(false)
  })

  it('r8d1322Line 含文字', () => {
    const key = Object.keys(R8D1322)[0]
    expect(r8d1322Line(key)).toContain(r8d1322Of(key)!.text)
  })
})
