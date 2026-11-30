import { describe, it, expect } from 'vitest'
import { R8D1018, r8d1018Of, r8d1018Line, r8d1018Level, isR8D1018, r8d1018Ids } from '../shared/social/npcR8d1018'

describe('NPC 勤勉志', () => {
  it('每人都有勤勉志记录', () => {
    for (const key of Object.keys(R8D1018)) {
      const v = r8d1018Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1018Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1018)[0]
    const v = r8d1018Of(key)!
    v.text = '污染'
    expect(r8d1018Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1018Of(bad)).toBeNull()
      expect(r8d1018Line(bad)).toBe('')
      expect(r8d1018Level(bad)).toBe(0)
      expect(isR8D1018(bad)).toBe(false)
    }
  })

  it('r8d1018Ids 与表键一致', () => {
    expect(r8d1018Ids()).toEqual(Object.keys(R8D1018))
  })

  it('r8d1018Level / isR8D1018 一致', () => {
    for (const key of Object.keys(R8D1018)) expect(r8d1018Level(key)).toBe(r8d1018Of(key)!.level)
    const hit = Object.keys(R8D1018).find((k) => r8d1018Level(k) >= 3)!
    expect(isR8D1018(hit)).toBe(true)
    expect(isR8D1018('nope')).toBe(false)
  })

  it('r8d1018Line 含文字', () => {
    const key = Object.keys(R8D1018)[0]
    expect(r8d1018Line(key)).toContain(r8d1018Of(key)!.text)
  })
})
