import { describe, it, expect } from 'vitest'
import { R8D2018, r8d2018Of, r8d2018Line, r8d2018Level, isR8D2018, r8d2018Ids } from '../shared/social/npcR8d2018'

describe('NPC 勤勉风', () => {
  it('每人都有勤勉风记录', () => {
    for (const key of Object.keys(R8D2018)) {
      const v = r8d2018Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2018Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2018)[0]
    const v = r8d2018Of(key)!
    v.text = '污染'
    expect(r8d2018Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2018Of(bad)).toBeNull()
      expect(r8d2018Line(bad)).toBe('')
      expect(r8d2018Level(bad)).toBe(0)
      expect(isR8D2018(bad)).toBe(false)
    }
  })

  it('r8d2018Ids 与表键一致', () => {
    expect(r8d2018Ids()).toEqual(Object.keys(R8D2018))
  })

  it('r8d2018Level / isR8D2018 一致', () => {
    for (const key of Object.keys(R8D2018)) expect(r8d2018Level(key)).toBe(r8d2018Of(key)!.level)
    const hit = Object.keys(R8D2018).find((k) => r8d2018Level(k) >= 3)!
    expect(isR8D2018(hit)).toBe(true)
    expect(isR8D2018('nope')).toBe(false)
  })

  it('r8d2018Line 含文字', () => {
    const key = Object.keys(R8D2018)[0]
    expect(r8d2018Line(key)).toContain(r8d2018Of(key)!.text)
  })
})
