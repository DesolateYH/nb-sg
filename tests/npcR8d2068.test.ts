import { describe, it, expect } from 'vitest'
import { R8D2068, r8d2068Of, r8d2068Line, r8d2068Level, isR8D2068, r8d2068Ids } from '../shared/social/npcR8d2068'

describe('NPC 勇猛风', () => {
  it('每人都有勇猛风记录', () => {
    for (const key of Object.keys(R8D2068)) {
      const v = r8d2068Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2068Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2068)[0]
    const v = r8d2068Of(key)!
    v.text = '污染'
    expect(r8d2068Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2068Of(bad)).toBeNull()
      expect(r8d2068Line(bad)).toBe('')
      expect(r8d2068Level(bad)).toBe(0)
      expect(isR8D2068(bad)).toBe(false)
    }
  })

  it('r8d2068Ids 与表键一致', () => {
    expect(r8d2068Ids()).toEqual(Object.keys(R8D2068))
  })

  it('r8d2068Level / isR8D2068 一致', () => {
    for (const key of Object.keys(R8D2068)) expect(r8d2068Level(key)).toBe(r8d2068Of(key)!.level)
    const hit = Object.keys(R8D2068).find((k) => r8d2068Level(k) >= 3)!
    expect(isR8D2068(hit)).toBe(true)
    expect(isR8D2068('nope')).toBe(false)
  })

  it('r8d2068Line 含文字', () => {
    const key = Object.keys(R8D2068)[0]
    expect(r8d2068Line(key)).toContain(r8d2068Of(key)!.text)
  })
})
