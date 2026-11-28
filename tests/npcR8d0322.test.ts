import { describe, it, expect } from 'vitest'
import { R8D0322, r8d0322Of, r8d0322Line, r8d0322Level, isR8D0322, r8d0322Ids } from '../shared/social/npcR8d0322'

describe('NPC 严谨心', () => {
  it('每人都有严谨心记录', () => {
    for (const key of Object.keys(R8D0322)) {
      const v = r8d0322Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0322Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0322)[0]
    const v = r8d0322Of(key)!
    v.text = '污染'
    expect(r8d0322Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0322Of(bad)).toBeNull()
      expect(r8d0322Line(bad)).toBe('')
      expect(r8d0322Level(bad)).toBe(0)
      expect(isR8D0322(bad)).toBe(false)
    }
  })

  it('r8d0322Ids 与表键一致', () => {
    expect(r8d0322Ids()).toEqual(Object.keys(R8D0322))
  })

  it('r8d0322Level / isR8D0322 一致', () => {
    for (const key of Object.keys(R8D0322)) expect(r8d0322Level(key)).toBe(r8d0322Of(key)!.level)
    const hit = Object.keys(R8D0322).find((k) => r8d0322Level(k) >= 2)!
    expect(isR8D0322(hit)).toBe(true)
    expect(isR8D0322('nope')).toBe(false)
  })

  it('r8d0322Line 含文字', () => {
    const key = Object.keys(R8D0322)[0]
    expect(r8d0322Line(key)).toContain(r8d0322Of(key)!.text)
  })
})
