import { describe, it, expect } from 'vitest'
import { R8D1293, r8d1293Of, r8d1293Line, r8d1293Level, isR8D1293, r8d1293Ids } from '../shared/social/npcR8d1293'

describe('NPC 无私意', () => {
  it('每人都有无私意记录', () => {
    for (const key of Object.keys(R8D1293)) {
      const v = r8d1293Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1293Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1293)[0]
    const v = r8d1293Of(key)!
    v.text = '污染'
    expect(r8d1293Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1293Of(bad)).toBeNull()
      expect(r8d1293Line(bad)).toBe('')
      expect(r8d1293Level(bad)).toBe(0)
      expect(isR8D1293(bad)).toBe(false)
    }
  })

  it('r8d1293Ids 与表键一致', () => {
    expect(r8d1293Ids()).toEqual(Object.keys(R8D1293))
  })

  it('r8d1293Level / isR8D1293 一致', () => {
    for (const key of Object.keys(R8D1293)) expect(r8d1293Level(key)).toBe(r8d1293Of(key)!.level)
    const hit = Object.keys(R8D1293).find((k) => r8d1293Level(k) >= 3)!
    expect(isR8D1293(hit)).toBe(true)
    expect(isR8D1293('nope')).toBe(false)
  })

  it('r8d1293Line 含文字', () => {
    const key = Object.keys(R8D1293)[0]
    expect(r8d1293Line(key)).toContain(r8d1293Of(key)!.text)
  })
})
