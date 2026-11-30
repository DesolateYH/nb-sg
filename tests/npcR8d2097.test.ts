import { describe, it, expect } from 'vitest'
import { R8D2097, r8d2097Of, r8d2097Line, r8d2097Level, isR8D2097, r8d2097Ids } from '../shared/social/npcR8d2097'

describe('NPC 恒心风', () => {
  it('每人都有恒心风记录', () => {
    for (const key of Object.keys(R8D2097)) {
      const v = r8d2097Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2097Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2097)[0]
    const v = r8d2097Of(key)!
    v.text = '污染'
    expect(r8d2097Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2097Of(bad)).toBeNull()
      expect(r8d2097Line(bad)).toBe('')
      expect(r8d2097Level(bad)).toBe(0)
      expect(isR8D2097(bad)).toBe(false)
    }
  })

  it('r8d2097Ids 与表键一致', () => {
    expect(r8d2097Ids()).toEqual(Object.keys(R8D2097))
  })

  it('r8d2097Level / isR8D2097 一致', () => {
    for (const key of Object.keys(R8D2097)) expect(r8d2097Level(key)).toBe(r8d2097Of(key)!.level)
    const hit = Object.keys(R8D2097).find((k) => r8d2097Level(k) >= 2)!
    expect(isR8D2097(hit)).toBe(true)
    expect(isR8D2097('nope')).toBe(false)
  })

  it('r8d2097Line 含文字', () => {
    const key = Object.keys(R8D2097)[0]
    expect(r8d2097Line(key)).toContain(r8d2097Of(key)!.text)
  })
})
