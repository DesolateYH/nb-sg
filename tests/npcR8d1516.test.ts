import { describe, it, expect } from 'vitest'
import { R8D1516, r8d1516Of, r8d1516Line, r8d1516Level, isR8D1516, r8d1516Ids } from '../shared/social/npcR8d1516'

describe('NPC 倔强见', () => {
  it('每人都有倔强见记录', () => {
    for (const key of Object.keys(R8D1516)) {
      const v = r8d1516Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1516Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1516)[0]
    const v = r8d1516Of(key)!
    v.text = '污染'
    expect(r8d1516Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1516Of(bad)).toBeNull()
      expect(r8d1516Line(bad)).toBe('')
      expect(r8d1516Level(bad)).toBe(0)
      expect(isR8D1516(bad)).toBe(false)
    }
  })

  it('r8d1516Ids 与表键一致', () => {
    expect(r8d1516Ids()).toEqual(Object.keys(R8D1516))
  })

  it('r8d1516Level / isR8D1516 一致', () => {
    for (const key of Object.keys(R8D1516)) expect(r8d1516Level(key)).toBe(r8d1516Of(key)!.level)
    const hit = Object.keys(R8D1516).find((k) => r8d1516Level(k) >= 1)!
    expect(isR8D1516(hit)).toBe(true)
    expect(isR8D1516('nope')).toBe(false)
  })

  it('r8d1516Line 含文字', () => {
    const key = Object.keys(R8D1516)[0]
    expect(r8d1516Line(key)).toContain(r8d1516Of(key)!.text)
  })
})
