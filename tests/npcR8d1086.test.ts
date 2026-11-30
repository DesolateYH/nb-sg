import { describe, it, expect } from 'vitest'
import { R8D1086, r8d1086Of, r8d1086Line, r8d1086Level, isR8D1086, r8d1086Ids } from '../shared/social/npcR8d1086'

describe('NPC 节约志', () => {
  it('每人都有节约志记录', () => {
    for (const key of Object.keys(R8D1086)) {
      const v = r8d1086Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1086Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1086)[0]
    const v = r8d1086Of(key)!
    v.text = '污染'
    expect(r8d1086Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1086Of(bad)).toBeNull()
      expect(r8d1086Line(bad)).toBe('')
      expect(r8d1086Level(bad)).toBe(0)
      expect(isR8D1086(bad)).toBe(false)
    }
  })

  it('r8d1086Ids 与表键一致', () => {
    expect(r8d1086Ids()).toEqual(Object.keys(R8D1086))
  })

  it('r8d1086Level / isR8D1086 一致', () => {
    for (const key of Object.keys(R8D1086)) expect(r8d1086Level(key)).toBe(r8d1086Of(key)!.level)
    const hit = Object.keys(R8D1086).find((k) => r8d1086Level(k) >= 1)!
    expect(isR8D1086(hit)).toBe(true)
    expect(isR8D1086('nope')).toBe(false)
  })

  it('r8d1086Line 含文字', () => {
    const key = Object.keys(R8D1086)[0]
    expect(r8d1086Line(key)).toContain(r8d1086Of(key)!.text)
  })
})
