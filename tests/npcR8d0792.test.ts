import { describe, it, expect } from 'vitest'
import { R8D0792, r8d0792Of, r8d0792Line, r8d0792Level, isR8D0792, r8d0792Ids } from '../shared/social/npcR8d0792'

describe('NPC 担当骨', () => {
  it('每人都有担当骨记录', () => {
    for (const key of Object.keys(R8D0792)) {
      const v = r8d0792Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0792Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0792)[0]
    const v = r8d0792Of(key)!
    v.text = '污染'
    expect(r8d0792Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0792Of(bad)).toBeNull()
      expect(r8d0792Line(bad)).toBe('')
      expect(r8d0792Level(bad)).toBe(0)
      expect(isR8D0792(bad)).toBe(false)
    }
  })

  it('r8d0792Ids 与表键一致', () => {
    expect(r8d0792Ids()).toEqual(Object.keys(R8D0792))
  })

  it('r8d0792Level / isR8D0792 一致', () => {
    for (const key of Object.keys(R8D0792)) expect(r8d0792Level(key)).toBe(r8d0792Of(key)!.level)
    const hit = Object.keys(R8D0792).find((k) => r8d0792Level(k) >= 2)!
    expect(isR8D0792(hit)).toBe(true)
    expect(isR8D0792('nope')).toBe(false)
  })

  it('r8d0792Line 含文字', () => {
    const key = Object.keys(R8D0792)[0]
    expect(r8d0792Line(key)).toContain(r8d0792Of(key)!.text)
  })
})
