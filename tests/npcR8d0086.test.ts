import { describe, it, expect } from 'vitest'
import { R8D0086, r8d0086Of, r8d0086Line, r8d0086Level, isR8D0086, r8d0086Ids } from '../shared/social/npcR8d0086'

describe('NPC 节约度', () => {
  it('每人都有节约度记录', () => {
    for (const key of Object.keys(R8D0086)) {
      const v = r8d0086Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0086Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0086)[0]
    const v = r8d0086Of(key)!
    v.text = '污染'
    expect(r8d0086Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0086Of(bad)).toBeNull()
      expect(r8d0086Line(bad)).toBe('')
      expect(r8d0086Level(bad)).toBe(0)
      expect(isR8D0086(bad)).toBe(false)
    }
  })

  it('r8d0086Ids 与表键一致', () => {
    expect(r8d0086Ids()).toEqual(Object.keys(R8D0086))
  })

  it('r8d0086Level / isR8D0086 一致', () => {
    for (const key of Object.keys(R8D0086)) expect(r8d0086Level(key)).toBe(r8d0086Of(key)!.level)
    const hit = Object.keys(R8D0086).find((k) => r8d0086Level(k) >= 1)!
    expect(isR8D0086(hit)).toBe(true)
    expect(isR8D0086('nope')).toBe(false)
  })

  it('r8d0086Line 含文字', () => {
    const key = Object.keys(R8D0086)[0]
    expect(r8d0086Line(key)).toContain(r8d0086Of(key)!.text)
  })
})
