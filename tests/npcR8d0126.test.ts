import { describe, it, expect } from 'vitest'
import { R8D0126, r8d0126Of, r8d0126Line, r8d0126Level, isR8D0126, r8d0126Ids } from '../shared/social/npcR8d0126'

describe('NPC 踏实感', () => {
  it('每人都有踏实感记录', () => {
    for (const key of Object.keys(R8D0126)) {
      const v = r8d0126Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0126Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0126)[0]
    const v = r8d0126Of(key)!
    v.text = '污染'
    expect(r8d0126Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0126Of(bad)).toBeNull()
      expect(r8d0126Line(bad)).toBe('')
      expect(r8d0126Level(bad)).toBe(0)
      expect(isR8D0126(bad)).toBe(false)
    }
  })

  it('r8d0126Ids 与表键一致', () => {
    expect(r8d0126Ids()).toEqual(Object.keys(R8D0126))
  })

  it('r8d0126Level / isR8D0126 一致', () => {
    for (const key of Object.keys(R8D0126)) expect(r8d0126Level(key)).toBe(r8d0126Of(key)!.level)
    const hit = Object.keys(R8D0126).find((k) => r8d0126Level(k) >= 1)!
    expect(isR8D0126(hit)).toBe(true)
    expect(isR8D0126('nope')).toBe(false)
  })

  it('r8d0126Line 含文字', () => {
    const key = Object.keys(R8D0126)[0]
    expect(r8d0126Line(key)).toContain(r8d0126Of(key)!.text)
  })
})
