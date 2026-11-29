import { describe, it, expect } from 'vitest'
import { R8D0890, r8d0890Of, r8d0890Line, r8d0890Level, isR8D0890, r8d0890Ids } from '../shared/social/npcR8d0890'

describe('NPC 守时胆', () => {
  it('每人都有守时胆记录', () => {
    for (const key of Object.keys(R8D0890)) {
      const v = r8d0890Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0890Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0890)[0]
    const v = r8d0890Of(key)!
    v.text = '污染'
    expect(r8d0890Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0890Of(bad)).toBeNull()
      expect(r8d0890Line(bad)).toBe('')
      expect(r8d0890Level(bad)).toBe(0)
      expect(isR8D0890(bad)).toBe(false)
    }
  })

  it('r8d0890Ids 与表键一致', () => {
    expect(r8d0890Ids()).toEqual(Object.keys(R8D0890))
  })

  it('r8d0890Level / isR8D0890 一致', () => {
    for (const key of Object.keys(R8D0890)) expect(r8d0890Level(key)).toBe(r8d0890Of(key)!.level)
    const hit = Object.keys(R8D0890).find((k) => r8d0890Level(k) >= 5)!
    expect(isR8D0890(hit)).toBe(true)
    expect(isR8D0890('nope')).toBe(false)
  })

  it('r8d0890Line 含文字', () => {
    const key = Object.keys(R8D0890)[0]
    expect(r8d0890Line(key)).toContain(r8d0890Of(key)!.text)
  })
})
