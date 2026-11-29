import { describe, it, expect } from 'vitest'
import { R8D0717, r8d0717Of, r8d0717Line, r8d0717Level, isR8D0717, r8d0717Ids } from '../shared/social/npcR8d0717'

describe('NPC 执着骨', () => {
  it('每人都有执着骨记录', () => {
    for (const key of Object.keys(R8D0717)) {
      const v = r8d0717Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0717Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0717)[0]
    const v = r8d0717Of(key)!
    v.text = '污染'
    expect(r8d0717Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0717Of(bad)).toBeNull()
      expect(r8d0717Line(bad)).toBe('')
      expect(r8d0717Level(bad)).toBe(0)
      expect(isR8D0717(bad)).toBe(false)
    }
  })

  it('r8d0717Ids 与表键一致', () => {
    expect(r8d0717Ids()).toEqual(Object.keys(R8D0717))
  })

  it('r8d0717Level / isR8D0717 一致', () => {
    for (const key of Object.keys(R8D0717)) expect(r8d0717Level(key)).toBe(r8d0717Of(key)!.level)
    const hit = Object.keys(R8D0717).find((k) => r8d0717Level(k) >= 2)!
    expect(isR8D0717(hit)).toBe(true)
    expect(isR8D0717('nope')).toBe(false)
  })

  it('r8d0717Line 含文字', () => {
    const key = Object.keys(R8D0717)[0]
    expect(r8d0717Line(key)).toContain(r8d0717Of(key)!.text)
  })
})
