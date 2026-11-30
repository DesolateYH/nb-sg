import { describe, it, expect } from 'vitest'
import { R8D1427, r8d1427Of, r8d1427Line, r8d1427Level, isR8D1427, r8d1427Ids } from '../shared/social/npcR8d1427'

describe('NPC 稳重思', () => {
  it('每人都有稳重思记录', () => {
    for (const key of Object.keys(R8D1427)) {
      const v = r8d1427Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1427Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1427)[0]
    const v = r8d1427Of(key)!
    v.text = '污染'
    expect(r8d1427Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1427Of(bad)).toBeNull()
      expect(r8d1427Line(bad)).toBe('')
      expect(r8d1427Level(bad)).toBe(0)
      expect(isR8D1427(bad)).toBe(false)
    }
  })

  it('r8d1427Ids 与表键一致', () => {
    expect(r8d1427Ids()).toEqual(Object.keys(R8D1427))
  })

  it('r8d1427Level / isR8D1427 一致', () => {
    for (const key of Object.keys(R8D1427)) expect(r8d1427Level(key)).toBe(r8d1427Of(key)!.level)
    const hit = Object.keys(R8D1427).find((k) => r8d1427Level(k) >= 2)!
    expect(isR8D1427(hit)).toBe(true)
    expect(isR8D1427('nope')).toBe(false)
  })

  it('r8d1427Line 含文字', () => {
    const key = Object.keys(R8D1427)[0]
    expect(r8d1427Line(key)).toContain(r8d1427Of(key)!.text)
  })
})
