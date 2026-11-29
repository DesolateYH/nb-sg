import { describe, it, expect } from 'vitest'
import { R8D0710, r8d0710Of, r8d0710Line, r8d0710Level, isR8D0710, r8d0710Ids } from '../shared/social/npcR8d0710'

describe('NPC 冷静骨', () => {
  it('每人都有冷静骨记录', () => {
    for (const key of Object.keys(R8D0710)) {
      const v = r8d0710Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0710Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0710)[0]
    const v = r8d0710Of(key)!
    v.text = '污染'
    expect(r8d0710Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0710Of(bad)).toBeNull()
      expect(r8d0710Line(bad)).toBe('')
      expect(r8d0710Level(bad)).toBe(0)
      expect(isR8D0710(bad)).toBe(false)
    }
  })

  it('r8d0710Ids 与表键一致', () => {
    expect(r8d0710Ids()).toEqual(Object.keys(R8D0710))
  })

  it('r8d0710Level / isR8D0710 一致', () => {
    for (const key of Object.keys(R8D0710)) expect(r8d0710Level(key)).toBe(r8d0710Of(key)!.level)
    const hit = Object.keys(R8D0710).find((k) => r8d0710Level(k) >= 5)!
    expect(isR8D0710(hit)).toBe(true)
    expect(isR8D0710('nope')).toBe(false)
  })

  it('r8d0710Line 含文字', () => {
    const key = Object.keys(R8D0710)[0]
    expect(r8d0710Line(key)).toContain(r8d0710Of(key)!.text)
  })
})
