import { describe, it, expect } from 'vitest'
import { R8D0110, r8d0110Of, r8d0110Line, r8d0110Level, isR8D0110, r8d0110Ids } from '../shared/social/npcR8d0110'

describe('NPC 冷静感', () => {
  it('每人都有冷静感记录', () => {
    for (const key of Object.keys(R8D0110)) {
      const v = r8d0110Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0110Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0110)[0]
    const v = r8d0110Of(key)!
    v.text = '污染'
    expect(r8d0110Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0110Of(bad)).toBeNull()
      expect(r8d0110Line(bad)).toBe('')
      expect(r8d0110Level(bad)).toBe(0)
      expect(isR8D0110(bad)).toBe(false)
    }
  })

  it('r8d0110Ids 与表键一致', () => {
    expect(r8d0110Ids()).toEqual(Object.keys(R8D0110))
  })

  it('r8d0110Level / isR8D0110 一致', () => {
    for (const key of Object.keys(R8D0110)) expect(r8d0110Level(key)).toBe(r8d0110Of(key)!.level)
    const hit = Object.keys(R8D0110).find((k) => r8d0110Level(k) >= 5)!
    expect(isR8D0110(hit)).toBe(true)
    expect(isR8D0110('nope')).toBe(false)
  })

  it('r8d0110Line 含文字', () => {
    const key = Object.keys(R8D0110)[0]
    expect(r8d0110Line(key)).toContain(r8d0110Of(key)!.text)
  })
})
