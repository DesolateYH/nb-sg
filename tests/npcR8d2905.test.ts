import { describe, it, expect } from 'vitest'
import { R8D2905, r8d2905Of, r8d2905Line, r8d2905Level, isR8D2905, r8d2905Ids } from '../shared/social/npcR8d2905'

describe('NPC 敏锐穆', () => {
  it('每人都有敏锐穆记录', () => {
    for (const key of Object.keys(R8D2905)) {
      const v = r8d2905Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2905Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2905)[0]
    const v = r8d2905Of(key)!
    v.text = '污染'
    expect(r8d2905Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2905Of(bad)).toBeNull()
      expect(r8d2905Line(bad)).toBe('')
      expect(r8d2905Level(bad)).toBe(0)
      expect(isR8D2905(bad)).toBe(false)
    }
  })

  it('r8d2905Ids 与表键一致', () => {
    expect(r8d2905Ids()).toEqual(Object.keys(R8D2905))
  })

  it('r8d2905Level / isR8D2905 一致', () => {
    for (const key of Object.keys(R8D2905)) expect(r8d2905Level(key)).toBe(r8d2905Of(key)!.level)
    const hit = Object.keys(R8D2905).find((k) => r8d2905Level(k) >= 5)!
    expect(isR8D2905(hit)).toBe(true)
    expect(isR8D2905('nope')).toBe(false)
  })

  it('r8d2905Line 含文字', () => {
    const key = Object.keys(R8D2905)[0]
    expect(r8d2905Line(key)).toContain(r8d2905Of(key)!.text)
  })
})
