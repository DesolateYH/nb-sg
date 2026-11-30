import { describe, it, expect } from 'vitest'
import { R8D1323, r8d1323Of, r8d1323Line, r8d1323Level, isR8D1323, r8d1323Ids } from '../shared/social/npcR8d1323'

describe('NPC 细致念', () => {
  it('每人都有细致念记录', () => {
    for (const key of Object.keys(R8D1323)) {
      const v = r8d1323Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1323Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1323)[0]
    const v = r8d1323Of(key)!
    v.text = '污染'
    expect(r8d1323Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1323Of(bad)).toBeNull()
      expect(r8d1323Line(bad)).toBe('')
      expect(r8d1323Level(bad)).toBe(0)
      expect(isR8D1323(bad)).toBe(false)
    }
  })

  it('r8d1323Ids 与表键一致', () => {
    expect(r8d1323Ids()).toEqual(Object.keys(R8D1323))
  })

  it('r8d1323Level / isR8D1323 一致', () => {
    for (const key of Object.keys(R8D1323)) expect(r8d1323Level(key)).toBe(r8d1323Of(key)!.level)
    const hit = Object.keys(R8D1323).find((k) => r8d1323Level(k) >= 3)!
    expect(isR8D1323(hit)).toBe(true)
    expect(isR8D1323('nope')).toBe(false)
  })

  it('r8d1323Line 含文字', () => {
    const key = Object.keys(R8D1323)[0]
    expect(r8d1323Line(key)).toContain(r8d1323Of(key)!.text)
  })
})
