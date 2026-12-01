import { describe, it, expect } from 'vitest'
import { R8D2540, r8d2540Of, r8d2540Line, r8d2540Level, isR8D2540, r8d2540Ids } from '../shared/social/npcR8d2540'

describe('NPC 亲切锐', () => {
  it('每人都有亲切锐记录', () => {
    for (const key of Object.keys(R8D2540)) {
      const v = r8d2540Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2540Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2540)[0]
    const v = r8d2540Of(key)!
    v.text = '污染'
    expect(r8d2540Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2540Of(bad)).toBeNull()
      expect(r8d2540Line(bad)).toBe('')
      expect(r8d2540Level(bad)).toBe(0)
      expect(isR8D2540(bad)).toBe(false)
    }
  })

  it('r8d2540Ids 与表键一致', () => {
    expect(r8d2540Ids()).toEqual(Object.keys(R8D2540))
  })

  it('r8d2540Level / isR8D2540 一致', () => {
    for (const key of Object.keys(R8D2540)) expect(r8d2540Level(key)).toBe(r8d2540Of(key)!.level)
    const hit = Object.keys(R8D2540).find((k) => r8d2540Level(k) >= 5)!
    expect(isR8D2540(hit)).toBe(true)
    expect(isR8D2540('nope')).toBe(false)
  })

  it('r8d2540Line 含文字', () => {
    const key = Object.keys(R8D2540)[0]
    expect(r8d2540Line(key)).toContain(r8d2540Of(key)!.text)
  })
})
