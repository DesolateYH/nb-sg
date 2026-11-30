import { describe, it, expect } from 'vitest'
import { R8D1892, r8d1892Of, r8d1892Line, r8d1892Level, isR8D1892, r8d1892Ids } from '../shared/social/npcR8d1892'

describe('NPC 担当格', () => {
  it('每人都有担当格记录', () => {
    for (const key of Object.keys(R8D1892)) {
      const v = r8d1892Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1892Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1892)[0]
    const v = r8d1892Of(key)!
    v.text = '污染'
    expect(r8d1892Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1892Of(bad)).toBeNull()
      expect(r8d1892Line(bad)).toBe('')
      expect(r8d1892Level(bad)).toBe(0)
      expect(isR8D1892(bad)).toBe(false)
    }
  })

  it('r8d1892Ids 与表键一致', () => {
    expect(r8d1892Ids()).toEqual(Object.keys(R8D1892))
  })

  it('r8d1892Level / isR8D1892 一致', () => {
    for (const key of Object.keys(R8D1892)) expect(r8d1892Level(key)).toBe(r8d1892Of(key)!.level)
    const hit = Object.keys(R8D1892).find((k) => r8d1892Level(k) >= 2)!
    expect(isR8D1892(hit)).toBe(true)
    expect(isR8D1892('nope')).toBe(false)
  })

  it('r8d1892Line 含文字', () => {
    const key = Object.keys(R8D1892)[0]
    expect(r8d1892Line(key)).toContain(r8d1892Of(key)!.text)
  })
})
