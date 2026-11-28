import { describe, it, expect } from 'vitest'
import { R8D0402, r8d0402Of, r8d0402Line, r8d0402Level, isR8D0402, r8d0402Ids } from '../shared/social/npcR8d0402'

describe('NPC 睿智气', () => {
  it('每人都有睿智气记录', () => {
    for (const key of Object.keys(R8D0402)) {
      const v = r8d0402Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0402Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0402)[0]
    const v = r8d0402Of(key)!
    v.text = '污染'
    expect(r8d0402Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0402Of(bad)).toBeNull()
      expect(r8d0402Line(bad)).toBe('')
      expect(r8d0402Level(bad)).toBe(0)
      expect(isR8D0402(bad)).toBe(false)
    }
  })

  it('r8d0402Ids 与表键一致', () => {
    expect(r8d0402Ids()).toEqual(Object.keys(R8D0402))
  })

  it('r8d0402Level / isR8D0402 一致', () => {
    for (const key of Object.keys(R8D0402)) expect(r8d0402Level(key)).toBe(r8d0402Of(key)!.level)
    const hit = Object.keys(R8D0402).find((k) => r8d0402Level(k) >= 2)!
    expect(isR8D0402(hit)).toBe(true)
    expect(isR8D0402('nope')).toBe(false)
  })

  it('r8d0402Line 含文字', () => {
    const key = Object.keys(R8D0402)[0]
    expect(r8d0402Line(key)).toContain(r8d0402Of(key)!.text)
  })
})
