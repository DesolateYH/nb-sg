import { describe, it, expect } from 'vitest'
import { R8D0352, r8d0352Of, r8d0352Line, r8d0352Level, isR8D0352, r8d0352Ids } from '../shared/social/npcR8d0352'

describe('NPC 耿直心', () => {
  it('每人都有耿直心记录', () => {
    for (const key of Object.keys(R8D0352)) {
      const v = r8d0352Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0352Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0352)[0]
    const v = r8d0352Of(key)!
    v.text = '污染'
    expect(r8d0352Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0352Of(bad)).toBeNull()
      expect(r8d0352Line(bad)).toBe('')
      expect(r8d0352Level(bad)).toBe(0)
      expect(isR8D0352(bad)).toBe(false)
    }
  })

  it('r8d0352Ids 与表键一致', () => {
    expect(r8d0352Ids()).toEqual(Object.keys(R8D0352))
  })

  it('r8d0352Level / isR8D0352 一致', () => {
    for (const key of Object.keys(R8D0352)) expect(r8d0352Level(key)).toBe(r8d0352Of(key)!.level)
    const hit = Object.keys(R8D0352).find((k) => r8d0352Level(k) >= 2)!
    expect(isR8D0352(hit)).toBe(true)
    expect(isR8D0352('nope')).toBe(false)
  })

  it('r8d0352Line 含文字', () => {
    const key = Object.keys(R8D0352)[0]
    expect(r8d0352Line(key)).toContain(r8d0352Of(key)!.text)
  })
})
