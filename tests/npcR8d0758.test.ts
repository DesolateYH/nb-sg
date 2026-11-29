import { describe, it, expect } from 'vitest'
import { R8D0758, r8d0758Of, r8d0758Line, r8d0758Level, isR8D0758, r8d0758Ids } from '../shared/social/npcR8d0758'

describe('NPC 善良骨', () => {
  it('每人都有善良骨记录', () => {
    for (const key of Object.keys(R8D0758)) {
      const v = r8d0758Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0758Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0758)[0]
    const v = r8d0758Of(key)!
    v.text = '污染'
    expect(r8d0758Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0758Of(bad)).toBeNull()
      expect(r8d0758Line(bad)).toBe('')
      expect(r8d0758Level(bad)).toBe(0)
      expect(isR8D0758(bad)).toBe(false)
    }
  })

  it('r8d0758Ids 与表键一致', () => {
    expect(r8d0758Ids()).toEqual(Object.keys(R8D0758))
  })

  it('r8d0758Level / isR8D0758 一致', () => {
    for (const key of Object.keys(R8D0758)) expect(r8d0758Level(key)).toBe(r8d0758Of(key)!.level)
    const hit = Object.keys(R8D0758).find((k) => r8d0758Level(k) >= 3)!
    expect(isR8D0758(hit)).toBe(true)
    expect(isR8D0758('nope')).toBe(false)
  })

  it('r8d0758Line 含文字', () => {
    const key = Object.keys(R8D0758)[0]
    expect(r8d0758Line(key)).toContain(r8d0758Of(key)!.text)
  })
})
