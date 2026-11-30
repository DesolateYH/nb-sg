import { describe, it, expect } from 'vitest'
import { R8D1379, r8d1379Of, r8d1379Line, r8d1379Level, isR8D1379, r8d1379Ids } from '../shared/social/npcR8d1379'

describe('NPC 细腻念', () => {
  it('每人都有细腻念记录', () => {
    for (const key of Object.keys(R8D1379)) {
      const v = r8d1379Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1379Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1379)[0]
    const v = r8d1379Of(key)!
    v.text = '污染'
    expect(r8d1379Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1379Of(bad)).toBeNull()
      expect(r8d1379Line(bad)).toBe('')
      expect(r8d1379Level(bad)).toBe(0)
      expect(isR8D1379(bad)).toBe(false)
    }
  })

  it('r8d1379Ids 与表键一致', () => {
    expect(r8d1379Ids()).toEqual(Object.keys(R8D1379))
  })

  it('r8d1379Level / isR8D1379 一致', () => {
    for (const key of Object.keys(R8D1379)) expect(r8d1379Level(key)).toBe(r8d1379Of(key)!.level)
    const hit = Object.keys(R8D1379).find((k) => r8d1379Level(k) >= 4)!
    expect(isR8D1379(hit)).toBe(true)
    expect(isR8D1379('nope')).toBe(false)
  })

  it('r8d1379Line 含文字', () => {
    const key = Object.keys(R8D1379)[0]
    expect(r8d1379Line(key)).toContain(r8d1379Of(key)!.text)
  })
})
