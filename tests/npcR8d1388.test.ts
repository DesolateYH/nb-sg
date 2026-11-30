import { describe, it, expect } from 'vitest'
import { R8D1388, r8d1388Of, r8d1388Line, r8d1388Level, isR8D1388, r8d1388Ids } from '../shared/social/npcR8d1388'

describe('NPC 清白念', () => {
  it('每人都有清白念记录', () => {
    for (const key of Object.keys(R8D1388)) {
      const v = r8d1388Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1388Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1388)[0]
    const v = r8d1388Of(key)!
    v.text = '污染'
    expect(r8d1388Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1388Of(bad)).toBeNull()
      expect(r8d1388Line(bad)).toBe('')
      expect(r8d1388Level(bad)).toBe(0)
      expect(isR8D1388(bad)).toBe(false)
    }
  })

  it('r8d1388Ids 与表键一致', () => {
    expect(r8d1388Ids()).toEqual(Object.keys(R8D1388))
  })

  it('r8d1388Level / isR8D1388 一致', () => {
    for (const key of Object.keys(R8D1388)) expect(r8d1388Level(key)).toBe(r8d1388Of(key)!.level)
    const hit = Object.keys(R8D1388).find((k) => r8d1388Level(k) >= 3)!
    expect(isR8D1388(hit)).toBe(true)
    expect(isR8D1388('nope')).toBe(false)
  })

  it('r8d1388Line 含文字', () => {
    const key = Object.keys(R8D1388)[0]
    expect(r8d1388Line(key)).toContain(r8d1388Of(key)!.text)
  })
})
