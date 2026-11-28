import { describe, it, expect } from 'vitest'
import { R8D0068, r8d0068Of, r8d0068Line, r8d0068Level, isR8D0068, r8d0068Ids } from '../shared/social/npcR8d0068'

describe('NPC 勇猛度', () => {
  it('每人都有勇猛度记录', () => {
    for (const key of Object.keys(R8D0068)) {
      const v = r8d0068Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0068Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0068)[0]
    const v = r8d0068Of(key)!
    v.text = '污染'
    expect(r8d0068Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0068Of(bad)).toBeNull()
      expect(r8d0068Line(bad)).toBe('')
      expect(r8d0068Level(bad)).toBe(0)
      expect(isR8D0068(bad)).toBe(false)
    }
  })

  it('r8d0068Ids 与表键一致', () => {
    expect(r8d0068Ids()).toEqual(Object.keys(R8D0068))
  })

  it('r8d0068Level / isR8D0068 一致', () => {
    for (const key of Object.keys(R8D0068)) expect(r8d0068Level(key)).toBe(r8d0068Of(key)!.level)
    const hit = Object.keys(R8D0068).find((k) => r8d0068Level(k) >= 3)!
    expect(isR8D0068(hit)).toBe(true)
    expect(isR8D0068('nope')).toBe(false)
  })

  it('r8d0068Line 含文字', () => {
    const key = Object.keys(R8D0068)[0]
    expect(r8d0068Line(key)).toContain(r8d0068Of(key)!.text)
  })
})
