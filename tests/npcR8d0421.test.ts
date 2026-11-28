import { describe, it, expect } from 'vitest'
import { R8D0421, r8d0421Of, r8d0421Line, r8d0421Level, isR8D0421, r8d0421Ids } from '../shared/social/npcR8d0421'

describe('NPC 认真气', () => {
  it('每人都有认真气记录', () => {
    for (const key of Object.keys(R8D0421)) {
      const v = r8d0421Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0421Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0421)[0]
    const v = r8d0421Of(key)!
    v.text = '污染'
    expect(r8d0421Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0421Of(bad)).toBeNull()
      expect(r8d0421Line(bad)).toBe('')
      expect(r8d0421Level(bad)).toBe(0)
      expect(isR8D0421(bad)).toBe(false)
    }
  })

  it('r8d0421Ids 与表键一致', () => {
    expect(r8d0421Ids()).toEqual(Object.keys(R8D0421))
  })

  it('r8d0421Level / isR8D0421 一致', () => {
    for (const key of Object.keys(R8D0421)) expect(r8d0421Level(key)).toBe(r8d0421Of(key)!.level)
    const hit = Object.keys(R8D0421).find((k) => r8d0421Level(k) >= 1)!
    expect(isR8D0421(hit)).toBe(true)
    expect(isR8D0421('nope')).toBe(false)
  })

  it('r8d0421Line 含文字', () => {
    const key = Object.keys(R8D0421)[0]
    expect(r8d0421Line(key)).toContain(r8d0421Of(key)!.text)
  })
})
