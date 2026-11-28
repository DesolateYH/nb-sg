import { describe, it, expect } from 'vitest'
import { R8D0191, r8d0191Of, r8d0191Line, r8d0191Level, isR8D0191, r8d0191Ids } from '../shared/social/npcR8d0191'

describe('NPC 负责感', () => {
  it('每人都有负责感记录', () => {
    for (const key of Object.keys(R8D0191)) {
      const v = r8d0191Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0191Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0191)[0]
    const v = r8d0191Of(key)!
    v.text = '污染'
    expect(r8d0191Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0191Of(bad)).toBeNull()
      expect(r8d0191Line(bad)).toBe('')
      expect(r8d0191Level(bad)).toBe(0)
      expect(isR8D0191(bad)).toBe(false)
    }
  })

  it('r8d0191Ids 与表键一致', () => {
    expect(r8d0191Ids()).toEqual(Object.keys(R8D0191))
  })

  it('r8d0191Level / isR8D0191 一致', () => {
    for (const key of Object.keys(R8D0191)) expect(r8d0191Level(key)).toBe(r8d0191Of(key)!.level)
    const hit = Object.keys(R8D0191).find((k) => r8d0191Level(k) >= 1)!
    expect(isR8D0191(hit)).toBe(true)
    expect(isR8D0191('nope')).toBe(false)
  })

  it('r8d0191Line 含文字', () => {
    const key = Object.keys(R8D0191)[0]
    expect(r8d0191Line(key)).toContain(r8d0191Of(key)!.text)
  })
})
