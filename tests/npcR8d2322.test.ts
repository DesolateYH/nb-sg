import { describe, it, expect } from 'vitest'
import { R8D2322, r8d2322Of, r8d2322Line, r8d2322Level, isR8D2322, r8d2322Ids } from '../shared/social/npcR8d2322'

describe('NPC 严谨魂', () => {
  it('每人都有严谨魂记录', () => {
    for (const key of Object.keys(R8D2322)) {
      const v = r8d2322Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2322Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2322)[0]
    const v = r8d2322Of(key)!
    v.text = '污染'
    expect(r8d2322Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2322Of(bad)).toBeNull()
      expect(r8d2322Line(bad)).toBe('')
      expect(r8d2322Level(bad)).toBe(0)
      expect(isR8D2322(bad)).toBe(false)
    }
  })

  it('r8d2322Ids 与表键一致', () => {
    expect(r8d2322Ids()).toEqual(Object.keys(R8D2322))
  })

  it('r8d2322Level / isR8D2322 一致', () => {
    for (const key of Object.keys(R8D2322)) expect(r8d2322Level(key)).toBe(r8d2322Of(key)!.level)
    const hit = Object.keys(R8D2322).find((k) => r8d2322Level(k) >= 2)!
    expect(isR8D2322(hit)).toBe(true)
    expect(isR8D2322('nope')).toBe(false)
  })

  it('r8d2322Line 含文字', () => {
    const key = Object.keys(R8D2322)[0]
    expect(r8d2322Line(key)).toContain(r8d2322Of(key)!.text)
  })
})
