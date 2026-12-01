import { describe, it, expect } from 'vitest'
import { R8D2449, r8d2449Of, r8d2449Line, r8d2449Level, isR8D2449, r8d2449Ids } from '../shared/social/npcR8d2449'

describe('NPC 圆滑魄', () => {
  it('每人都有圆滑魄记录', () => {
    for (const key of Object.keys(R8D2449)) {
      const v = r8d2449Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2449Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2449)[0]
    const v = r8d2449Of(key)!
    v.text = '污染'
    expect(r8d2449Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2449Of(bad)).toBeNull()
      expect(r8d2449Line(bad)).toBe('')
      expect(r8d2449Level(bad)).toBe(0)
      expect(isR8D2449(bad)).toBe(false)
    }
  })

  it('r8d2449Ids 与表键一致', () => {
    expect(r8d2449Ids()).toEqual(Object.keys(R8D2449))
  })

  it('r8d2449Level / isR8D2449 一致', () => {
    for (const key of Object.keys(R8D2449)) expect(r8d2449Level(key)).toBe(r8d2449Of(key)!.level)
    const hit = Object.keys(R8D2449).find((k) => r8d2449Level(k) >= 4)!
    expect(isR8D2449(hit)).toBe(true)
    expect(isR8D2449('nope')).toBe(false)
  })

  it('r8d2449Line 含文字', () => {
    const key = Object.keys(R8D2449)[0]
    expect(r8d2449Line(key)).toContain(r8d2449Of(key)!.text)
  })
})
