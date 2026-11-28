import { describe, it, expect } from 'vitest'
import { R8D0380, r8d0380Of, r8d0380Line, r8d0380Level, isR8D0380, r8d0380Ids } from '../shared/social/npcR8d0380'

describe('NPC 温柔心', () => {
  it('每人都有温柔心记录', () => {
    for (const key of Object.keys(R8D0380)) {
      const v = r8d0380Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0380Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0380)[0]
    const v = r8d0380Of(key)!
    v.text = '污染'
    expect(r8d0380Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0380Of(bad)).toBeNull()
      expect(r8d0380Line(bad)).toBe('')
      expect(r8d0380Level(bad)).toBe(0)
      expect(isR8D0380(bad)).toBe(false)
    }
  })

  it('r8d0380Ids 与表键一致', () => {
    expect(r8d0380Ids()).toEqual(Object.keys(R8D0380))
  })

  it('r8d0380Level / isR8D0380 一致', () => {
    for (const key of Object.keys(R8D0380)) expect(r8d0380Level(key)).toBe(r8d0380Of(key)!.level)
    const hit = Object.keys(R8D0380).find((k) => r8d0380Level(k) >= 5)!
    expect(isR8D0380(hit)).toBe(true)
    expect(isR8D0380('nope')).toBe(false)
  })

  it('r8d0380Line 含文字', () => {
    const key = Object.keys(R8D0380)[0]
    expect(r8d0380Line(key)).toContain(r8d0380Of(key)!.text)
  })
})
