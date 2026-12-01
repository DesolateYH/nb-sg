import { describe, it, expect } from 'vitest'
import { R8D2717, r8d2717Of, r8d2717Line, r8d2717Level, isR8D2717, r8d2717Ids } from '../shared/social/npcR8d2717'

describe('NPC 执着朗', () => {
  it('每人都有执着朗记录', () => {
    for (const key of Object.keys(R8D2717)) {
      const v = r8d2717Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2717Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2717)[0]
    const v = r8d2717Of(key)!
    v.text = '污染'
    expect(r8d2717Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2717Of(bad)).toBeNull()
      expect(r8d2717Line(bad)).toBe('')
      expect(r8d2717Level(bad)).toBe(0)
      expect(isR8D2717(bad)).toBe(false)
    }
  })

  it('r8d2717Ids 与表键一致', () => {
    expect(r8d2717Ids()).toEqual(Object.keys(R8D2717))
  })

  it('r8d2717Level / isR8D2717 一致', () => {
    for (const key of Object.keys(R8D2717)) expect(r8d2717Level(key)).toBe(r8d2717Of(key)!.level)
    const hit = Object.keys(R8D2717).find((k) => r8d2717Level(k) >= 2)!
    expect(isR8D2717(hit)).toBe(true)
    expect(isR8D2717('nope')).toBe(false)
  })

  it('r8d2717Line 含文字', () => {
    const key = Object.keys(R8D2717)[0]
    expect(r8d2717Line(key)).toContain(r8d2717Of(key)!.text)
  })
})
