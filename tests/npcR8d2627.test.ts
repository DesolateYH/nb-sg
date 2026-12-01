import { describe, it, expect } from 'vitest'
import { R8D2627, r8d2627Of, r8d2627Line, r8d2627Level, isR8D2627, r8d2627Ids } from '../shared/social/npcR8d2627'

describe('NPC 稳重韧', () => {
  it('每人都有稳重韧记录', () => {
    for (const key of Object.keys(R8D2627)) {
      const v = r8d2627Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2627Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2627)[0]
    const v = r8d2627Of(key)!
    v.text = '污染'
    expect(r8d2627Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2627Of(bad)).toBeNull()
      expect(r8d2627Line(bad)).toBe('')
      expect(r8d2627Level(bad)).toBe(0)
      expect(isR8D2627(bad)).toBe(false)
    }
  })

  it('r8d2627Ids 与表键一致', () => {
    expect(r8d2627Ids()).toEqual(Object.keys(R8D2627))
  })

  it('r8d2627Level / isR8D2627 一致', () => {
    for (const key of Object.keys(R8D2627)) expect(r8d2627Level(key)).toBe(r8d2627Of(key)!.level)
    const hit = Object.keys(R8D2627).find((k) => r8d2627Level(k) >= 2)!
    expect(isR8D2627(hit)).toBe(true)
    expect(isR8D2627('nope')).toBe(false)
  })

  it('r8d2627Line 含文字', () => {
    const key = Object.keys(R8D2627)[0]
    expect(r8d2627Line(key)).toContain(r8d2627Of(key)!.text)
  })
})
