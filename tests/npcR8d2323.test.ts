import { describe, it, expect } from 'vitest'
import { R8D2323, r8d2323Of, r8d2323Line, r8d2323Level, isR8D2323, r8d2323Ids } from '../shared/social/npcR8d2323'

describe('NPC 细致魂', () => {
  it('每人都有细致魂记录', () => {
    for (const key of Object.keys(R8D2323)) {
      const v = r8d2323Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2323Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2323)[0]
    const v = r8d2323Of(key)!
    v.text = '污染'
    expect(r8d2323Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2323Of(bad)).toBeNull()
      expect(r8d2323Line(bad)).toBe('')
      expect(r8d2323Level(bad)).toBe(0)
      expect(isR8D2323(bad)).toBe(false)
    }
  })

  it('r8d2323Ids 与表键一致', () => {
    expect(r8d2323Ids()).toEqual(Object.keys(R8D2323))
  })

  it('r8d2323Level / isR8D2323 一致', () => {
    for (const key of Object.keys(R8D2323)) expect(r8d2323Level(key)).toBe(r8d2323Of(key)!.level)
    const hit = Object.keys(R8D2323).find((k) => r8d2323Level(k) >= 3)!
    expect(isR8D2323(hit)).toBe(true)
    expect(isR8D2323('nope')).toBe(false)
  })

  it('r8d2323Line 含文字', () => {
    const key = Object.keys(R8D2323)[0]
    expect(r8d2323Line(key)).toContain(r8d2323Of(key)!.text)
  })
})
