import { describe, it, expect } from 'vitest'
import { R8D0097, r8d0097Of, r8d0097Line, r8d0097Level, isR8D0097, r8d0097Ids } from '../shared/social/npcR8d0097'

describe('NPC 恒心度', () => {
  it('每人都有恒心度记录', () => {
    for (const key of Object.keys(R8D0097)) {
      const v = r8d0097Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0097Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0097)[0]
    const v = r8d0097Of(key)!
    v.text = '污染'
    expect(r8d0097Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0097Of(bad)).toBeNull()
      expect(r8d0097Line(bad)).toBe('')
      expect(r8d0097Level(bad)).toBe(0)
      expect(isR8D0097(bad)).toBe(false)
    }
  })

  it('r8d0097Ids 与表键一致', () => {
    expect(r8d0097Ids()).toEqual(Object.keys(R8D0097))
  })

  it('r8d0097Level / isR8D0097 一致', () => {
    for (const key of Object.keys(R8D0097)) expect(r8d0097Level(key)).toBe(r8d0097Of(key)!.level)
    const hit = Object.keys(R8D0097).find((k) => r8d0097Level(k) >= 2)!
    expect(isR8D0097(hit)).toBe(true)
    expect(isR8D0097('nope')).toBe(false)
  })

  it('r8d0097Line 含文字', () => {
    const key = Object.keys(R8D0097)[0]
    expect(r8d0097Line(key)).toContain(r8d0097Of(key)!.text)
  })
})
