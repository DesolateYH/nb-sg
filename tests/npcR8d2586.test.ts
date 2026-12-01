import { describe, it, expect } from 'vitest'
import { R8D2586, r8d2586Of, r8d2586Line, r8d2586Level, isR8D2586, r8d2586Ids } from '../shared/social/npcR8d2586'

describe('NPC 节约锐', () => {
  it('每人都有节约锐记录', () => {
    for (const key of Object.keys(R8D2586)) {
      const v = r8d2586Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2586Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2586)[0]
    const v = r8d2586Of(key)!
    v.text = '污染'
    expect(r8d2586Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2586Of(bad)).toBeNull()
      expect(r8d2586Line(bad)).toBe('')
      expect(r8d2586Level(bad)).toBe(0)
      expect(isR8D2586(bad)).toBe(false)
    }
  })

  it('r8d2586Ids 与表键一致', () => {
    expect(r8d2586Ids()).toEqual(Object.keys(R8D2586))
  })

  it('r8d2586Level / isR8D2586 一致', () => {
    for (const key of Object.keys(R8D2586)) expect(r8d2586Level(key)).toBe(r8d2586Of(key)!.level)
    const hit = Object.keys(R8D2586).find((k) => r8d2586Level(k) >= 1)!
    expect(isR8D2586(hit)).toBe(true)
    expect(isR8D2586('nope')).toBe(false)
  })

  it('r8d2586Line 含文字', () => {
    const key = Object.keys(R8D2586)[0]
    expect(r8d2586Line(key)).toContain(r8d2586Of(key)!.text)
  })
})
