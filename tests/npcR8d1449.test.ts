import { describe, it, expect } from 'vitest'
import { R8D1449, r8d1449Of, r8d1449Line, r8d1449Level, isR8D1449, r8d1449Ids } from '../shared/social/npcR8d1449'

describe('NPC 圆滑思', () => {
  it('每人都有圆滑思记录', () => {
    for (const key of Object.keys(R8D1449)) {
      const v = r8d1449Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1449Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1449)[0]
    const v = r8d1449Of(key)!
    v.text = '污染'
    expect(r8d1449Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1449Of(bad)).toBeNull()
      expect(r8d1449Line(bad)).toBe('')
      expect(r8d1449Level(bad)).toBe(0)
      expect(isR8D1449(bad)).toBe(false)
    }
  })

  it('r8d1449Ids 与表键一致', () => {
    expect(r8d1449Ids()).toEqual(Object.keys(R8D1449))
  })

  it('r8d1449Level / isR8D1449 一致', () => {
    for (const key of Object.keys(R8D1449)) expect(r8d1449Level(key)).toBe(r8d1449Of(key)!.level)
    const hit = Object.keys(R8D1449).find((k) => r8d1449Level(k) >= 4)!
    expect(isR8D1449(hit)).toBe(true)
    expect(isR8D1449('nope')).toBe(false)
  })

  it('r8d1449Line 含文字', () => {
    const key = Object.keys(R8D1449)[0]
    expect(r8d1449Line(key)).toContain(r8d1449Of(key)!.text)
  })
})
