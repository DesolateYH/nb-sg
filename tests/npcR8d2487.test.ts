import { describe, it, expect } from 'vitest'
import { R8D2487, r8d2487Of, r8d2487Line, r8d2487Level, isR8D2487, r8d2487Ids } from '../shared/social/npcR8d2487'

describe('NPC 廉洁魄', () => {
  it('每人都有廉洁魄记录', () => {
    for (const key of Object.keys(R8D2487)) {
      const v = r8d2487Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2487Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2487)[0]
    const v = r8d2487Of(key)!
    v.text = '污染'
    expect(r8d2487Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2487Of(bad)).toBeNull()
      expect(r8d2487Line(bad)).toBe('')
      expect(r8d2487Level(bad)).toBe(0)
      expect(isR8D2487(bad)).toBe(false)
    }
  })

  it('r8d2487Ids 与表键一致', () => {
    expect(r8d2487Ids()).toEqual(Object.keys(R8D2487))
  })

  it('r8d2487Level / isR8D2487 一致', () => {
    for (const key of Object.keys(R8D2487)) expect(r8d2487Level(key)).toBe(r8d2487Of(key)!.level)
    const hit = Object.keys(R8D2487).find((k) => r8d2487Level(k) >= 2)!
    expect(isR8D2487(hit)).toBe(true)
    expect(isR8D2487('nope')).toBe(false)
  })

  it('r8d2487Line 含文字', () => {
    const key = Object.keys(R8D2487)[0]
    expect(r8d2487Line(key)).toContain(r8d2487Of(key)!.text)
  })
})
