import { describe, it, expect } from 'vitest'
import { R8D1579, r8d1579Of, r8d1579Line, r8d1579Level, isR8D1579, r8d1579Ids } from '../shared/social/npcR8d1579'

describe('NPC 细腻见', () => {
  it('每人都有细腻见记录', () => {
    for (const key of Object.keys(R8D1579)) {
      const v = r8d1579Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1579Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1579)[0]
    const v = r8d1579Of(key)!
    v.text = '污染'
    expect(r8d1579Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1579Of(bad)).toBeNull()
      expect(r8d1579Line(bad)).toBe('')
      expect(r8d1579Level(bad)).toBe(0)
      expect(isR8D1579(bad)).toBe(false)
    }
  })

  it('r8d1579Ids 与表键一致', () => {
    expect(r8d1579Ids()).toEqual(Object.keys(R8D1579))
  })

  it('r8d1579Level / isR8D1579 一致', () => {
    for (const key of Object.keys(R8D1579)) expect(r8d1579Level(key)).toBe(r8d1579Of(key)!.level)
    const hit = Object.keys(R8D1579).find((k) => r8d1579Level(k) >= 4)!
    expect(isR8D1579(hit)).toBe(true)
    expect(isR8D1579('nope')).toBe(false)
  })

  it('r8d1579Line 含文字', () => {
    const key = Object.keys(R8D1579)[0]
    expect(r8d1579Line(key)).toContain(r8d1579Of(key)!.text)
  })
})
