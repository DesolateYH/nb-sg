import { describe, it, expect } from 'vitest'
import { R8D0831, r8d0831Of, r8d0831Line, r8d0831Level, isR8D0831, r8d0831Ids } from '../shared/social/npcR8d0831'

describe('NPC 热忱胆', () => {
  it('每人都有热忱胆记录', () => {
    for (const key of Object.keys(R8D0831)) {
      const v = r8d0831Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0831Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0831)[0]
    const v = r8d0831Of(key)!
    v.text = '污染'
    expect(r8d0831Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0831Of(bad)).toBeNull()
      expect(r8d0831Line(bad)).toBe('')
      expect(r8d0831Level(bad)).toBe(0)
      expect(isR8D0831(bad)).toBe(false)
    }
  })

  it('r8d0831Ids 与表键一致', () => {
    expect(r8d0831Ids()).toEqual(Object.keys(R8D0831))
  })

  it('r8d0831Level / isR8D0831 一致', () => {
    for (const key of Object.keys(R8D0831)) expect(r8d0831Level(key)).toBe(r8d0831Of(key)!.level)
    const hit = Object.keys(R8D0831).find((k) => r8d0831Level(k) >= 1)!
    expect(isR8D0831(hit)).toBe(true)
    expect(isR8D0831('nope')).toBe(false)
  })

  it('r8d0831Line 含文字', () => {
    const key = Object.keys(R8D0831)[0]
    expect(r8d0831Line(key)).toContain(r8d0831Of(key)!.text)
  })
})
