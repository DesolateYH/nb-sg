import { describe, it, expect } from 'vitest'
import { R8D0293, r8d0293Of, r8d0293Line, r8d0293Level, isR8D0293, r8d0293Ids } from '../shared/social/npcR8d0293'

describe('NPC 无私性', () => {
  it('每人都有无私性记录', () => {
    for (const key of Object.keys(R8D0293)) {
      const v = r8d0293Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0293Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0293)[0]
    const v = r8d0293Of(key)!
    v.text = '污染'
    expect(r8d0293Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0293Of(bad)).toBeNull()
      expect(r8d0293Line(bad)).toBe('')
      expect(r8d0293Level(bad)).toBe(0)
      expect(isR8D0293(bad)).toBe(false)
    }
  })

  it('r8d0293Ids 与表键一致', () => {
    expect(r8d0293Ids()).toEqual(Object.keys(R8D0293))
  })

  it('r8d0293Level / isR8D0293 一致', () => {
    for (const key of Object.keys(R8D0293)) expect(r8d0293Level(key)).toBe(r8d0293Of(key)!.level)
    const hit = Object.keys(R8D0293).find((k) => r8d0293Level(k) >= 3)!
    expect(isR8D0293(hit)).toBe(true)
    expect(isR8D0293('nope')).toBe(false)
  })

  it('r8d0293Line 含文字', () => {
    const key = Object.keys(R8D0293)[0]
    expect(r8d0293Line(key)).toContain(r8d0293Of(key)!.text)
  })
})
