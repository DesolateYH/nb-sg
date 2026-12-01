import { describe, it, expect } from 'vitest'
import { R8D2716, r8d2716Of, r8d2716Line, r8d2716Level, isR8D2716, r8d2716Ids } from '../shared/social/npcR8d2716'

describe('NPC 倔强朗', () => {
  it('每人都有倔强朗记录', () => {
    for (const key of Object.keys(R8D2716)) {
      const v = r8d2716Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2716Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2716)[0]
    const v = r8d2716Of(key)!
    v.text = '污染'
    expect(r8d2716Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2716Of(bad)).toBeNull()
      expect(r8d2716Line(bad)).toBe('')
      expect(r8d2716Level(bad)).toBe(0)
      expect(isR8D2716(bad)).toBe(false)
    }
  })

  it('r8d2716Ids 与表键一致', () => {
    expect(r8d2716Ids()).toEqual(Object.keys(R8D2716))
  })

  it('r8d2716Level / isR8D2716 一致', () => {
    for (const key of Object.keys(R8D2716)) expect(r8d2716Level(key)).toBe(r8d2716Of(key)!.level)
    const hit = Object.keys(R8D2716).find((k) => r8d2716Level(k) >= 1)!
    expect(isR8D2716(hit)).toBe(true)
    expect(isR8D2716('nope')).toBe(false)
  })

  it('r8d2716Line 含文字', () => {
    const key = Object.keys(R8D2716)[0]
    expect(r8d2716Line(key)).toContain(r8d2716Of(key)!.text)
  })
})
