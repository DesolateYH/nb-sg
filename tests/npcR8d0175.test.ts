import { describe, it, expect } from 'vitest'
import { R8D0175, r8d0175Of, r8d0175Line, r8d0175Level, isR8D0175, r8d0175Ids } from '../shared/social/npcR8d0175'

describe('NPC 豪放感', () => {
  it('每人都有豪放感记录', () => {
    for (const key of Object.keys(R8D0175)) {
      const v = r8d0175Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0175Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0175)[0]
    const v = r8d0175Of(key)!
    v.text = '污染'
    expect(r8d0175Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0175Of(bad)).toBeNull()
      expect(r8d0175Line(bad)).toBe('')
      expect(r8d0175Level(bad)).toBe(0)
      expect(isR8D0175(bad)).toBe(false)
    }
  })

  it('r8d0175Ids 与表键一致', () => {
    expect(r8d0175Ids()).toEqual(Object.keys(R8D0175))
  })

  it('r8d0175Level / isR8D0175 一致', () => {
    for (const key of Object.keys(R8D0175)) expect(r8d0175Level(key)).toBe(r8d0175Of(key)!.level)
    const hit = Object.keys(R8D0175).find((k) => r8d0175Level(k) >= 5)!
    expect(isR8D0175(hit)).toBe(true)
    expect(isR8D0175('nope')).toBe(false)
  })

  it('r8d0175Line 含文字', () => {
    const key = Object.keys(R8D0175)[0]
    expect(r8d0175Line(key)).toContain(r8d0175Of(key)!.text)
  })
})
