import { describe, it, expect } from 'vitest'
import { R8D3000, r8d3000Of, r8d3000Line, r8d3000Level, isR8D3000, r8d3000Ids } from '../shared/social/npcR8d3000'

describe('NPC 灵巧穆', () => {
  it('每人都有灵巧穆记录', () => {
    for (const key of Object.keys(R8D3000)) {
      const v = r8d3000Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d3000Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D3000)[0]
    const v = r8d3000Of(key)!
    v.text = '污染'
    expect(r8d3000Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d3000Of(bad)).toBeNull()
      expect(r8d3000Line(bad)).toBe('')
      expect(r8d3000Level(bad)).toBe(0)
      expect(isR8D3000(bad)).toBe(false)
    }
  })

  it('r8d3000Ids 与表键一致', () => {
    expect(r8d3000Ids()).toEqual(Object.keys(R8D3000))
  })

  it('r8d3000Level / isR8D3000 一致', () => {
    for (const key of Object.keys(R8D3000)) expect(r8d3000Level(key)).toBe(r8d3000Of(key)!.level)
    const hit = Object.keys(R8D3000).find((k) => r8d3000Level(k) >= 5)!
    expect(isR8D3000(hit)).toBe(true)
    expect(isR8D3000('nope')).toBe(false)
  })

  it('r8d3000Line 含文字', () => {
    const key = Object.keys(R8D3000)[0]
    expect(r8d3000Line(key)).toContain(r8d3000Of(key)!.text)
  })
})
