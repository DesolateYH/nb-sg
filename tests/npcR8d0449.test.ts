import { describe, it, expect } from 'vitest'
import { R8D0449, r8d0449Of, r8d0449Line, r8d0449Level, isR8D0449, r8d0449Ids } from '../shared/social/npcR8d0449'

describe('NPC 圆滑气', () => {
  it('每人都有圆滑气记录', () => {
    for (const key of Object.keys(R8D0449)) {
      const v = r8d0449Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0449Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0449)[0]
    const v = r8d0449Of(key)!
    v.text = '污染'
    expect(r8d0449Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0449Of(bad)).toBeNull()
      expect(r8d0449Line(bad)).toBe('')
      expect(r8d0449Level(bad)).toBe(0)
      expect(isR8D0449(bad)).toBe(false)
    }
  })

  it('r8d0449Ids 与表键一致', () => {
    expect(r8d0449Ids()).toEqual(Object.keys(R8D0449))
  })

  it('r8d0449Level / isR8D0449 一致', () => {
    for (const key of Object.keys(R8D0449)) expect(r8d0449Level(key)).toBe(r8d0449Of(key)!.level)
    const hit = Object.keys(R8D0449).find((k) => r8d0449Level(k) >= 4)!
    expect(isR8D0449(hit)).toBe(true)
    expect(isR8D0449('nope')).toBe(false)
  })

  it('r8d0449Line 含文字', () => {
    const key = Object.keys(R8D0449)[0]
    expect(r8d0449Line(key)).toContain(r8d0449Of(key)!.text)
  })
})
