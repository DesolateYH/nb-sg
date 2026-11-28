import { describe, it, expect } from 'vitest'
import { R8D0215, r8d0215Of, r8d0215Line, r8d0215Level, isR8D0215, r8d0215Ids } from '../shared/social/npcR8d0215'

describe('NPC 刚强性', () => {
  it('每人都有刚强性记录', () => {
    for (const key of Object.keys(R8D0215)) {
      const v = r8d0215Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0215Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0215)[0]
    const v = r8d0215Of(key)!
    v.text = '污染'
    expect(r8d0215Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0215Of(bad)).toBeNull()
      expect(r8d0215Line(bad)).toBe('')
      expect(r8d0215Level(bad)).toBe(0)
      expect(isR8D0215(bad)).toBe(false)
    }
  })

  it('r8d0215Ids 与表键一致', () => {
    expect(r8d0215Ids()).toEqual(Object.keys(R8D0215))
  })

  it('r8d0215Level / isR8D0215 一致', () => {
    for (const key of Object.keys(R8D0215)) expect(r8d0215Level(key)).toBe(r8d0215Of(key)!.level)
    const hit = Object.keys(R8D0215).find((k) => r8d0215Level(k) >= 5)!
    expect(isR8D0215(hit)).toBe(true)
    expect(isR8D0215('nope')).toBe(false)
  })

  it('r8d0215Line 含文字', () => {
    const key = Object.keys(R8D0215)[0]
    expect(r8d0215Line(key)).toContain(r8d0215Of(key)!.text)
  })
})
