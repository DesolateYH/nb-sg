import { describe, it, expect } from 'vitest'
import { R8D0586, r8d0586Of, r8d0586Line, r8d0586Level, isR8D0586, r8d0586Ids } from '../shared/social/npcR8d0586'

describe('NPC 节约神', () => {
  it('每人都有节约神记录', () => {
    for (const key of Object.keys(R8D0586)) {
      const v = r8d0586Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0586Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0586)[0]
    const v = r8d0586Of(key)!
    v.text = '污染'
    expect(r8d0586Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0586Of(bad)).toBeNull()
      expect(r8d0586Line(bad)).toBe('')
      expect(r8d0586Level(bad)).toBe(0)
      expect(isR8D0586(bad)).toBe(false)
    }
  })

  it('r8d0586Ids 与表键一致', () => {
    expect(r8d0586Ids()).toEqual(Object.keys(R8D0586))
  })

  it('r8d0586Level / isR8D0586 一致', () => {
    for (const key of Object.keys(R8D0586)) expect(r8d0586Level(key)).toBe(r8d0586Of(key)!.level)
    const hit = Object.keys(R8D0586).find((k) => r8d0586Level(k) >= 1)!
    expect(isR8D0586(hit)).toBe(true)
    expect(isR8D0586('nope')).toBe(false)
  })

  it('r8d0586Line 含文字', () => {
    const key = Object.keys(R8D0586)[0]
    expect(r8d0586Line(key)).toContain(r8d0586Of(key)!.text)
  })
})
