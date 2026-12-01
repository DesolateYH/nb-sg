import { describe, it, expect } from 'vitest'
import { R8D2367, r8d2367Of, r8d2367Line, r8d2367Level, isR8D2367, r8d2367Ids } from '../shared/social/npcR8d2367'

describe('NPC 自立魂', () => {
  it('每人都有自立魂记录', () => {
    for (const key of Object.keys(R8D2367)) {
      const v = r8d2367Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2367Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2367)[0]
    const v = r8d2367Of(key)!
    v.text = '污染'
    expect(r8d2367Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2367Of(bad)).toBeNull()
      expect(r8d2367Line(bad)).toBe('')
      expect(r8d2367Level(bad)).toBe(0)
      expect(isR8D2367(bad)).toBe(false)
    }
  })

  it('r8d2367Ids 与表键一致', () => {
    expect(r8d2367Ids()).toEqual(Object.keys(R8D2367))
  })

  it('r8d2367Level / isR8D2367 一致', () => {
    for (const key of Object.keys(R8D2367)) expect(r8d2367Level(key)).toBe(r8d2367Of(key)!.level)
    const hit = Object.keys(R8D2367).find((k) => r8d2367Level(k) >= 2)!
    expect(isR8D2367(hit)).toBe(true)
    expect(isR8D2367('nope')).toBe(false)
  })

  it('r8d2367Line 含文字', () => {
    const key = Object.keys(R8D2367)[0]
    expect(r8d2367Line(key)).toContain(r8d2367Of(key)!.text)
  })
})
