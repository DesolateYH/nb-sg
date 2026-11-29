import { describe, it, expect } from 'vitest'
import { R8D0905, r8d0905Of, r8d0905Line, r8d0905Level, isR8D0905, r8d0905Ids } from '../shared/social/npcR8d0905'

describe('NPC 敏锐锋', () => {
  it('每人都有敏锐锋记录', () => {
    for (const key of Object.keys(R8D0905)) {
      const v = r8d0905Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0905Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0905)[0]
    const v = r8d0905Of(key)!
    v.text = '污染'
    expect(r8d0905Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0905Of(bad)).toBeNull()
      expect(r8d0905Line(bad)).toBe('')
      expect(r8d0905Level(bad)).toBe(0)
      expect(isR8D0905(bad)).toBe(false)
    }
  })

  it('r8d0905Ids 与表键一致', () => {
    expect(r8d0905Ids()).toEqual(Object.keys(R8D0905))
  })

  it('r8d0905Level / isR8D0905 一致', () => {
    for (const key of Object.keys(R8D0905)) expect(r8d0905Level(key)).toBe(r8d0905Of(key)!.level)
    const hit = Object.keys(R8D0905).find((k) => r8d0905Level(k) >= 5)!
    expect(isR8D0905(hit)).toBe(true)
    expect(isR8D0905('nope')).toBe(false)
  })

  it('r8d0905Line 含文字', () => {
    const key = Object.keys(R8D0905)[0]
    expect(r8d0905Line(key)).toContain(r8d0905Of(key)!.text)
  })
})
