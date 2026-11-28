import { describe, it, expect } from 'vitest'
import { R8D0302, r8d0302Of, r8d0302Line, r8d0302Level, isR8D0302, r8d0302Ids } from '../shared/social/npcR8d0302'

describe('NPC 睿智心', () => {
  it('每人都有睿智心记录', () => {
    for (const key of Object.keys(R8D0302)) {
      const v = r8d0302Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0302Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0302)[0]
    const v = r8d0302Of(key)!
    v.text = '污染'
    expect(r8d0302Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0302Of(bad)).toBeNull()
      expect(r8d0302Line(bad)).toBe('')
      expect(r8d0302Level(bad)).toBe(0)
      expect(isR8D0302(bad)).toBe(false)
    }
  })

  it('r8d0302Ids 与表键一致', () => {
    expect(r8d0302Ids()).toEqual(Object.keys(R8D0302))
  })

  it('r8d0302Level / isR8D0302 一致', () => {
    for (const key of Object.keys(R8D0302)) expect(r8d0302Level(key)).toBe(r8d0302Of(key)!.level)
    const hit = Object.keys(R8D0302).find((k) => r8d0302Level(k) >= 2)!
    expect(isR8D0302(hit)).toBe(true)
    expect(isR8D0302('nope')).toBe(false)
  })

  it('r8d0302Line 含文字', () => {
    const key = Object.keys(R8D0302)[0]
    expect(r8d0302Line(key)).toContain(r8d0302Of(key)!.text)
  })
})
