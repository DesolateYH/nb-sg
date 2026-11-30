import { describe, it, expect } from 'vitest'
import { R8D1586, r8d1586Of, r8d1586Line, r8d1586Level, isR8D1586, r8d1586Ids } from '../shared/social/npcR8d1586'

describe('NPC 节约见', () => {
  it('每人都有节约见记录', () => {
    for (const key of Object.keys(R8D1586)) {
      const v = r8d1586Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1586Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1586)[0]
    const v = r8d1586Of(key)!
    v.text = '污染'
    expect(r8d1586Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1586Of(bad)).toBeNull()
      expect(r8d1586Line(bad)).toBe('')
      expect(r8d1586Level(bad)).toBe(0)
      expect(isR8D1586(bad)).toBe(false)
    }
  })

  it('r8d1586Ids 与表键一致', () => {
    expect(r8d1586Ids()).toEqual(Object.keys(R8D1586))
  })

  it('r8d1586Level / isR8D1586 一致', () => {
    for (const key of Object.keys(R8D1586)) expect(r8d1586Level(key)).toBe(r8d1586Of(key)!.level)
    const hit = Object.keys(R8D1586).find((k) => r8d1586Level(k) >= 1)!
    expect(isR8D1586(hit)).toBe(true)
    expect(isR8D1586('nope')).toBe(false)
  })

  it('r8d1586Line 含文字', () => {
    const key = Object.keys(R8D1586)[0]
    expect(r8d1586Line(key)).toContain(r8d1586Of(key)!.text)
  })
})
