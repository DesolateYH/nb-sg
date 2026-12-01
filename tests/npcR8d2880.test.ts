import { describe, it, expect } from 'vitest'
import { R8D2880, r8d2880Of, r8d2880Line, r8d2880Level, isR8D2880, r8d2880Ids } from '../shared/social/npcR8d2880'

describe('NPC 温柔肃', () => {
  it('每人都有温柔肃记录', () => {
    for (const key of Object.keys(R8D2880)) {
      const v = r8d2880Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2880Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2880)[0]
    const v = r8d2880Of(key)!
    v.text = '污染'
    expect(r8d2880Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2880Of(bad)).toBeNull()
      expect(r8d2880Line(bad)).toBe('')
      expect(r8d2880Level(bad)).toBe(0)
      expect(isR8D2880(bad)).toBe(false)
    }
  })

  it('r8d2880Ids 与表键一致', () => {
    expect(r8d2880Ids()).toEqual(Object.keys(R8D2880))
  })

  it('r8d2880Level / isR8D2880 一致', () => {
    for (const key of Object.keys(R8D2880)) expect(r8d2880Level(key)).toBe(r8d2880Of(key)!.level)
    const hit = Object.keys(R8D2880).find((k) => r8d2880Level(k) >= 5)!
    expect(isR8D2880(hit)).toBe(true)
    expect(isR8D2880('nope')).toBe(false)
  })

  it('r8d2880Line 含文字', () => {
    const key = Object.keys(R8D2880)[0]
    expect(r8d2880Line(key)).toContain(r8d2880Of(key)!.text)
  })
})
