import { describe, it, expect } from 'vitest'
import { R8D1162, r8d1162Of, r8d1162Line, r8d1162Level, isR8D1162, r8d1162Ids } from '../shared/social/npcR8d1162'

describe('NPC 诙谐情', () => {
  it('每人都有诙谐情记录', () => {
    for (const key of Object.keys(R8D1162)) {
      const v = r8d1162Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1162Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1162)[0]
    const v = r8d1162Of(key)!
    v.text = '污染'
    expect(r8d1162Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1162Of(bad)).toBeNull()
      expect(r8d1162Line(bad)).toBe('')
      expect(r8d1162Level(bad)).toBe(0)
      expect(isR8D1162(bad)).toBe(false)
    }
  })

  it('r8d1162Ids 与表键一致', () => {
    expect(r8d1162Ids()).toEqual(Object.keys(R8D1162))
  })

  it('r8d1162Level / isR8D1162 一致', () => {
    for (const key of Object.keys(R8D1162)) expect(r8d1162Level(key)).toBe(r8d1162Of(key)!.level)
    const hit = Object.keys(R8D1162).find((k) => r8d1162Level(k) >= 2)!
    expect(isR8D1162(hit)).toBe(true)
    expect(isR8D1162('nope')).toBe(false)
  })

  it('r8d1162Line 含文字', () => {
    const key = Object.keys(R8D1162)[0]
    expect(r8d1162Line(key)).toContain(r8d1162Of(key)!.text)
  })
})
