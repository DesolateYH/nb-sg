import { describe, it, expect } from 'vitest'
import { R8D1286, r8d1286Of, r8d1286Line, r8d1286Level, isR8D1286, r8d1286Ids } from '../shared/social/npcR8d1286'

describe('NPC 节约意', () => {
  it('每人都有节约意记录', () => {
    for (const key of Object.keys(R8D1286)) {
      const v = r8d1286Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1286Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1286)[0]
    const v = r8d1286Of(key)!
    v.text = '污染'
    expect(r8d1286Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1286Of(bad)).toBeNull()
      expect(r8d1286Line(bad)).toBe('')
      expect(r8d1286Level(bad)).toBe(0)
      expect(isR8D1286(bad)).toBe(false)
    }
  })

  it('r8d1286Ids 与表键一致', () => {
    expect(r8d1286Ids()).toEqual(Object.keys(R8D1286))
  })

  it('r8d1286Level / isR8D1286 一致', () => {
    for (const key of Object.keys(R8D1286)) expect(r8d1286Level(key)).toBe(r8d1286Of(key)!.level)
    const hit = Object.keys(R8D1286).find((k) => r8d1286Level(k) >= 1)!
    expect(isR8D1286(hit)).toBe(true)
    expect(isR8D1286('nope')).toBe(false)
  })

  it('r8d1286Line 含文字', () => {
    const key = Object.keys(R8D1286)[0]
    expect(r8d1286Line(key)).toContain(r8d1286Of(key)!.text)
  })
})
