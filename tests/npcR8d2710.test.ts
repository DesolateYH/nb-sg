import { describe, it, expect } from 'vitest'
import { R8D2710, r8d2710Of, r8d2710Line, r8d2710Level, isR8D2710, r8d2710Ids } from '../shared/social/npcR8d2710'

describe('NPC 冷静朗', () => {
  it('每人都有冷静朗记录', () => {
    for (const key of Object.keys(R8D2710)) {
      const v = r8d2710Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2710Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2710)[0]
    const v = r8d2710Of(key)!
    v.text = '污染'
    expect(r8d2710Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2710Of(bad)).toBeNull()
      expect(r8d2710Line(bad)).toBe('')
      expect(r8d2710Level(bad)).toBe(0)
      expect(isR8D2710(bad)).toBe(false)
    }
  })

  it('r8d2710Ids 与表键一致', () => {
    expect(r8d2710Ids()).toEqual(Object.keys(R8D2710))
  })

  it('r8d2710Level / isR8D2710 一致', () => {
    for (const key of Object.keys(R8D2710)) expect(r8d2710Level(key)).toBe(r8d2710Of(key)!.level)
    const hit = Object.keys(R8D2710).find((k) => r8d2710Level(k) >= 5)!
    expect(isR8D2710(hit)).toBe(true)
    expect(isR8D2710('nope')).toBe(false)
  })

  it('r8d2710Line 含文字', () => {
    const key = Object.keys(R8D2710)[0]
    expect(r8d2710Line(key)).toContain(r8d2710Of(key)!.text)
  })
})
