import { describe, it, expect } from 'vitest'
import { R8D0785, r8d0785Of, r8d0785Line, r8d0785Level, isR8D0785, r8d0785Ids } from '../shared/social/npcR8d0785'

describe('NPC 节俭骨', () => {
  it('每人都有节俭骨记录', () => {
    for (const key of Object.keys(R8D0785)) {
      const v = r8d0785Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0785Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0785)[0]
    const v = r8d0785Of(key)!
    v.text = '污染'
    expect(r8d0785Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0785Of(bad)).toBeNull()
      expect(r8d0785Line(bad)).toBe('')
      expect(r8d0785Level(bad)).toBe(0)
      expect(isR8D0785(bad)).toBe(false)
    }
  })

  it('r8d0785Ids 与表键一致', () => {
    expect(r8d0785Ids()).toEqual(Object.keys(R8D0785))
  })

  it('r8d0785Level / isR8D0785 一致', () => {
    for (const key of Object.keys(R8D0785)) expect(r8d0785Level(key)).toBe(r8d0785Of(key)!.level)
    const hit = Object.keys(R8D0785).find((k) => r8d0785Level(k) >= 5)!
    expect(isR8D0785(hit)).toBe(true)
    expect(isR8D0785('nope')).toBe(false)
  })

  it('r8d0785Line 含文字', () => {
    const key = Object.keys(R8D0785)[0]
    expect(r8d0785Line(key)).toContain(r8d0785Of(key)!.text)
  })
})
