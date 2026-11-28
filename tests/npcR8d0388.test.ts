import { describe, it, expect } from 'vitest'
import { R8D0388, r8d0388Of, r8d0388Line, r8d0388Level, isR8D0388, r8d0388Ids } from '../shared/social/npcR8d0388'

describe('NPC 清白心', () => {
  it('每人都有清白心记录', () => {
    for (const key of Object.keys(R8D0388)) {
      const v = r8d0388Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0388Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0388)[0]
    const v = r8d0388Of(key)!
    v.text = '污染'
    expect(r8d0388Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0388Of(bad)).toBeNull()
      expect(r8d0388Line(bad)).toBe('')
      expect(r8d0388Level(bad)).toBe(0)
      expect(isR8D0388(bad)).toBe(false)
    }
  })

  it('r8d0388Ids 与表键一致', () => {
    expect(r8d0388Ids()).toEqual(Object.keys(R8D0388))
  })

  it('r8d0388Level / isR8D0388 一致', () => {
    for (const key of Object.keys(R8D0388)) expect(r8d0388Level(key)).toBe(r8d0388Of(key)!.level)
    const hit = Object.keys(R8D0388).find((k) => r8d0388Level(k) >= 3)!
    expect(isR8D0388(hit)).toBe(true)
    expect(isR8D0388('nope')).toBe(false)
  })

  it('r8d0388Line 含文字', () => {
    const key = Object.keys(R8D0388)[0]
    expect(r8d0388Line(key)).toContain(r8d0388Of(key)!.text)
  })
})
