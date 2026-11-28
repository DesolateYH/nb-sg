import { describe, it, expect } from 'vitest'
import { R8D0579, r8d0579Of, r8d0579Line, r8d0579Level, isR8D0579, r8d0579Ids } from '../shared/social/npcR8d0579'

describe('NPC 细腻神', () => {
  it('每人都有细腻神记录', () => {
    for (const key of Object.keys(R8D0579)) {
      const v = r8d0579Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0579Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0579)[0]
    const v = r8d0579Of(key)!
    v.text = '污染'
    expect(r8d0579Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0579Of(bad)).toBeNull()
      expect(r8d0579Line(bad)).toBe('')
      expect(r8d0579Level(bad)).toBe(0)
      expect(isR8D0579(bad)).toBe(false)
    }
  })

  it('r8d0579Ids 与表键一致', () => {
    expect(r8d0579Ids()).toEqual(Object.keys(R8D0579))
  })

  it('r8d0579Level / isR8D0579 一致', () => {
    for (const key of Object.keys(R8D0579)) expect(r8d0579Level(key)).toBe(r8d0579Of(key)!.level)
    const hit = Object.keys(R8D0579).find((k) => r8d0579Level(k) >= 4)!
    expect(isR8D0579(hit)).toBe(true)
    expect(isR8D0579('nope')).toBe(false)
  })

  it('r8d0579Line 含文字', () => {
    const key = Object.keys(R8D0579)[0]
    expect(r8d0579Line(key)).toContain(r8d0579Of(key)!.text)
  })
})
