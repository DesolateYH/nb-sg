import { describe, it, expect } from 'vitest'
import { R8D1408, r8d1408Of, r8d1408Line, r8d1408Level, isR8D1408, r8d1408Ids } from '../shared/social/npcR8d1408'

describe('NPC 沉稳思', () => {
  it('每人都有沉稳思记录', () => {
    for (const key of Object.keys(R8D1408)) {
      const v = r8d1408Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1408Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1408)[0]
    const v = r8d1408Of(key)!
    v.text = '污染'
    expect(r8d1408Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1408Of(bad)).toBeNull()
      expect(r8d1408Line(bad)).toBe('')
      expect(r8d1408Level(bad)).toBe(0)
      expect(isR8D1408(bad)).toBe(false)
    }
  })

  it('r8d1408Ids 与表键一致', () => {
    expect(r8d1408Ids()).toEqual(Object.keys(R8D1408))
  })

  it('r8d1408Level / isR8D1408 一致', () => {
    for (const key of Object.keys(R8D1408)) expect(r8d1408Level(key)).toBe(r8d1408Of(key)!.level)
    const hit = Object.keys(R8D1408).find((k) => r8d1408Level(k) >= 3)!
    expect(isR8D1408(hit)).toBe(true)
    expect(isR8D1408('nope')).toBe(false)
  })

  it('r8d1408Line 含文字', () => {
    const key = Object.keys(R8D1408)[0]
    expect(r8d1408Line(key)).toContain(r8d1408Of(key)!.text)
  })
})
