import { describe, it, expect } from 'vitest'
import { R8D1540, r8d1540Of, r8d1540Line, r8d1540Level, isR8D1540, r8d1540Ids } from '../shared/social/npcR8d1540'

describe('NPC 亲切见', () => {
  it('每人都有亲切见记录', () => {
    for (const key of Object.keys(R8D1540)) {
      const v = r8d1540Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1540Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1540)[0]
    const v = r8d1540Of(key)!
    v.text = '污染'
    expect(r8d1540Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1540Of(bad)).toBeNull()
      expect(r8d1540Line(bad)).toBe('')
      expect(r8d1540Level(bad)).toBe(0)
      expect(isR8D1540(bad)).toBe(false)
    }
  })

  it('r8d1540Ids 与表键一致', () => {
    expect(r8d1540Ids()).toEqual(Object.keys(R8D1540))
  })

  it('r8d1540Level / isR8D1540 一致', () => {
    for (const key of Object.keys(R8D1540)) expect(r8d1540Level(key)).toBe(r8d1540Of(key)!.level)
    const hit = Object.keys(R8D1540).find((k) => r8d1540Level(k) >= 5)!
    expect(isR8D1540(hit)).toBe(true)
    expect(isR8D1540('nope')).toBe(false)
  })

  it('r8d1540Line 含文字', () => {
    const key = Object.keys(R8D1540)[0]
    expect(r8d1540Line(key)).toContain(r8d1540Of(key)!.text)
  })
})
