import { describe, it, expect } from 'vitest'
import { R8D2215, r8d2215Of, r8d2215Line, r8d2215Level, isR8D2215, r8d2215Ids } from '../shared/social/npcR8d2215'

describe('NPC 刚强态', () => {
  it('每人都有刚强态记录', () => {
    for (const key of Object.keys(R8D2215)) {
      const v = r8d2215Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2215Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2215)[0]
    const v = r8d2215Of(key)!
    v.text = '污染'
    expect(r8d2215Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2215Of(bad)).toBeNull()
      expect(r8d2215Line(bad)).toBe('')
      expect(r8d2215Level(bad)).toBe(0)
      expect(isR8D2215(bad)).toBe(false)
    }
  })

  it('r8d2215Ids 与表键一致', () => {
    expect(r8d2215Ids()).toEqual(Object.keys(R8D2215))
  })

  it('r8d2215Level / isR8D2215 一致', () => {
    for (const key of Object.keys(R8D2215)) expect(r8d2215Level(key)).toBe(r8d2215Of(key)!.level)
    const hit = Object.keys(R8D2215).find((k) => r8d2215Level(k) >= 5)!
    expect(isR8D2215(hit)).toBe(true)
    expect(isR8D2215('nope')).toBe(false)
  })

  it('r8d2215Line 含文字', () => {
    const key = Object.keys(R8D2215)[0]
    expect(r8d2215Line(key)).toContain(r8d2215Of(key)!.text)
  })
})
