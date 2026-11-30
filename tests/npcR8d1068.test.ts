import { describe, it, expect } from 'vitest'
import { R8D1068, r8d1068Of, r8d1068Line, r8d1068Level, isR8D1068, r8d1068Ids } from '../shared/social/npcR8d1068'

describe('NPC 勇猛志', () => {
  it('每人都有勇猛志记录', () => {
    for (const key of Object.keys(R8D1068)) {
      const v = r8d1068Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1068Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1068)[0]
    const v = r8d1068Of(key)!
    v.text = '污染'
    expect(r8d1068Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1068Of(bad)).toBeNull()
      expect(r8d1068Line(bad)).toBe('')
      expect(r8d1068Level(bad)).toBe(0)
      expect(isR8D1068(bad)).toBe(false)
    }
  })

  it('r8d1068Ids 与表键一致', () => {
    expect(r8d1068Ids()).toEqual(Object.keys(R8D1068))
  })

  it('r8d1068Level / isR8D1068 一致', () => {
    for (const key of Object.keys(R8D1068)) expect(r8d1068Level(key)).toBe(r8d1068Of(key)!.level)
    const hit = Object.keys(R8D1068).find((k) => r8d1068Level(k) >= 3)!
    expect(isR8D1068(hit)).toBe(true)
    expect(isR8D1068('nope')).toBe(false)
  })

  it('r8d1068Line 含文字', () => {
    const key = Object.keys(R8D1068)[0]
    expect(r8d1068Line(key)).toContain(r8d1068Of(key)!.text)
  })
})
