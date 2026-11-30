import { describe, it, expect } from 'vitest'
import { R8D1367, r8d1367Of, r8d1367Line, r8d1367Level, isR8D1367, r8d1367Ids } from '../shared/social/npcR8d1367'

describe('NPC 自立念', () => {
  it('每人都有自立念记录', () => {
    for (const key of Object.keys(R8D1367)) {
      const v = r8d1367Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1367Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1367)[0]
    const v = r8d1367Of(key)!
    v.text = '污染'
    expect(r8d1367Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1367Of(bad)).toBeNull()
      expect(r8d1367Line(bad)).toBe('')
      expect(r8d1367Level(bad)).toBe(0)
      expect(isR8D1367(bad)).toBe(false)
    }
  })

  it('r8d1367Ids 与表键一致', () => {
    expect(r8d1367Ids()).toEqual(Object.keys(R8D1367))
  })

  it('r8d1367Level / isR8D1367 一致', () => {
    for (const key of Object.keys(R8D1367)) expect(r8d1367Level(key)).toBe(r8d1367Of(key)!.level)
    const hit = Object.keys(R8D1367).find((k) => r8d1367Level(k) >= 2)!
    expect(isR8D1367(hit)).toBe(true)
    expect(isR8D1367('nope')).toBe(false)
  })

  it('r8d1367Line 含文字', () => {
    const key = Object.keys(R8D1367)[0]
    expect(r8d1367Line(key)).toContain(r8d1367Of(key)!.text)
  })
})
