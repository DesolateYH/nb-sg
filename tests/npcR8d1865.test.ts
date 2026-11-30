import { describe, it, expect } from 'vitest'
import { R8D1865, r8d1865Of, r8d1865Line, r8d1865Level, isR8D1865, r8d1865Ids } from '../shared/social/npcR8d1865'

describe('NPC 自信格', () => {
  it('每人都有自信格记录', () => {
    for (const key of Object.keys(R8D1865)) {
      const v = r8d1865Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1865Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1865)[0]
    const v = r8d1865Of(key)!
    v.text = '污染'
    expect(r8d1865Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1865Of(bad)).toBeNull()
      expect(r8d1865Line(bad)).toBe('')
      expect(r8d1865Level(bad)).toBe(0)
      expect(isR8D1865(bad)).toBe(false)
    }
  })

  it('r8d1865Ids 与表键一致', () => {
    expect(r8d1865Ids()).toEqual(Object.keys(R8D1865))
  })

  it('r8d1865Level / isR8D1865 一致', () => {
    for (const key of Object.keys(R8D1865)) expect(r8d1865Level(key)).toBe(r8d1865Of(key)!.level)
    const hit = Object.keys(R8D1865).find((k) => r8d1865Level(k) >= 5)!
    expect(isR8D1865(hit)).toBe(true)
    expect(isR8D1865('nope')).toBe(false)
  })

  it('r8d1865Line 含文字', () => {
    const key = Object.keys(R8D1865)[0]
    expect(r8d1865Line(key)).toContain(r8d1865Of(key)!.text)
  })
})
