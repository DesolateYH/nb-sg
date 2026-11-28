import { describe, it, expect } from 'vitest'
import { R8D0133, r8d0133Of, r8d0133Line, r8d0133Level, isR8D0133, r8d0133Ids } from '../shared/social/npcR8d0133'

describe('NPC 开朗感', () => {
  it('每人都有开朗感记录', () => {
    for (const key of Object.keys(R8D0133)) {
      const v = r8d0133Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0133Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0133)[0]
    const v = r8d0133Of(key)!
    v.text = '污染'
    expect(r8d0133Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0133Of(bad)).toBeNull()
      expect(r8d0133Line(bad)).toBe('')
      expect(r8d0133Level(bad)).toBe(0)
      expect(isR8D0133(bad)).toBe(false)
    }
  })

  it('r8d0133Ids 与表键一致', () => {
    expect(r8d0133Ids()).toEqual(Object.keys(R8D0133))
  })

  it('r8d0133Level / isR8D0133 一致', () => {
    for (const key of Object.keys(R8D0133)) expect(r8d0133Level(key)).toBe(r8d0133Of(key)!.level)
    const hit = Object.keys(R8D0133).find((k) => r8d0133Level(k) >= 3)!
    expect(isR8D0133(hit)).toBe(true)
    expect(isR8D0133('nope')).toBe(false)
  })

  it('r8d0133Line 含文字', () => {
    const key = Object.keys(R8D0133)[0]
    expect(r8d0133Line(key)).toContain(r8d0133Of(key)!.text)
  })
})
