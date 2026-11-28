import { describe, it, expect } from 'vitest'
import { R8D0018, r8d0018Of, r8d0018Line, r8d0018Level, isR8D0018, r8d0018Ids } from '../shared/social/npcR8d0018'

describe('NPC 勤勉度', () => {
  it('每人都有勤勉度记录', () => {
    for (const key of Object.keys(R8D0018)) {
      const v = r8d0018Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0018Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0018)[0]
    const v = r8d0018Of(key)!
    v.text = '污染'
    expect(r8d0018Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0018Of(bad)).toBeNull()
      expect(r8d0018Line(bad)).toBe('')
      expect(r8d0018Level(bad)).toBe(0)
      expect(isR8D0018(bad)).toBe(false)
    }
  })

  it('r8d0018Ids 与表键一致', () => {
    expect(r8d0018Ids()).toEqual(Object.keys(R8D0018))
  })

  it('r8d0018Level / isR8D0018 一致', () => {
    for (const key of Object.keys(R8D0018)) expect(r8d0018Level(key)).toBe(r8d0018Of(key)!.level)
    const hit = Object.keys(R8D0018).find((k) => r8d0018Level(k) >= 3)!
    expect(isR8D0018(hit)).toBe(true)
    expect(isR8D0018('nope')).toBe(false)
  })

  it('r8d0018Line 含文字', () => {
    const key = Object.keys(R8D0018)[0]
    expect(r8d0018Line(key)).toContain(r8d0018Of(key)!.text)
  })
})
