import { describe, it, expect } from 'vitest'
import { R8D2408, r8d2408Of, r8d2408Line, r8d2408Level, isR8D2408, r8d2408Ids } from '../shared/social/npcR8d2408'

describe('NPC 沉稳魄', () => {
  it('每人都有沉稳魄记录', () => {
    for (const key of Object.keys(R8D2408)) {
      const v = r8d2408Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2408Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2408)[0]
    const v = r8d2408Of(key)!
    v.text = '污染'
    expect(r8d2408Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2408Of(bad)).toBeNull()
      expect(r8d2408Line(bad)).toBe('')
      expect(r8d2408Level(bad)).toBe(0)
      expect(isR8D2408(bad)).toBe(false)
    }
  })

  it('r8d2408Ids 与表键一致', () => {
    expect(r8d2408Ids()).toEqual(Object.keys(R8D2408))
  })

  it('r8d2408Level / isR8D2408 一致', () => {
    for (const key of Object.keys(R8D2408)) expect(r8d2408Level(key)).toBe(r8d2408Of(key)!.level)
    const hit = Object.keys(R8D2408).find((k) => r8d2408Level(k) >= 3)!
    expect(isR8D2408(hit)).toBe(true)
    expect(isR8D2408('nope')).toBe(false)
  })

  it('r8d2408Line 含文字', () => {
    const key = Object.keys(R8D2408)[0]
    expect(r8d2408Line(key)).toContain(r8d2408Of(key)!.text)
  })
})
