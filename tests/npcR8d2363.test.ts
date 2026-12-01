import { describe, it, expect } from 'vitest'
import { R8D2363, r8d2363Of, r8d2363Line, r8d2363Level, isR8D2363, r8d2363Ids } from '../shared/social/npcR8d2363'

describe('NPC 风趣魂', () => {
  it('每人都有风趣魂记录', () => {
    for (const key of Object.keys(R8D2363)) {
      const v = r8d2363Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2363Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2363)[0]
    const v = r8d2363Of(key)!
    v.text = '污染'
    expect(r8d2363Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2363Of(bad)).toBeNull()
      expect(r8d2363Line(bad)).toBe('')
      expect(r8d2363Level(bad)).toBe(0)
      expect(isR8D2363(bad)).toBe(false)
    }
  })

  it('r8d2363Ids 与表键一致', () => {
    expect(r8d2363Ids()).toEqual(Object.keys(R8D2363))
  })

  it('r8d2363Level / isR8D2363 一致', () => {
    for (const key of Object.keys(R8D2363)) expect(r8d2363Level(key)).toBe(r8d2363Of(key)!.level)
    const hit = Object.keys(R8D2363).find((k) => r8d2363Level(k) >= 3)!
    expect(isR8D2363(hit)).toBe(true)
    expect(isR8D2363('nope')).toBe(false)
  })

  it('r8d2363Line 含文字', () => {
    const key = Object.keys(R8D2363)[0]
    expect(r8d2363Line(key)).toContain(r8d2363Of(key)!.text)
  })
})
