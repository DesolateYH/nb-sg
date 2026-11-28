import { describe, it, expect } from 'vitest'
import { R8D0413, r8d0413Of, r8d0413Line, r8d0413Level, isR8D0413, r8d0413Ids } from '../shared/social/npcR8d0413'

describe('NPC 果断气', () => {
  it('每人都有果断气记录', () => {
    for (const key of Object.keys(R8D0413)) {
      const v = r8d0413Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0413Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0413)[0]
    const v = r8d0413Of(key)!
    v.text = '污染'
    expect(r8d0413Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0413Of(bad)).toBeNull()
      expect(r8d0413Line(bad)).toBe('')
      expect(r8d0413Level(bad)).toBe(0)
      expect(isR8D0413(bad)).toBe(false)
    }
  })

  it('r8d0413Ids 与表键一致', () => {
    expect(r8d0413Ids()).toEqual(Object.keys(R8D0413))
  })

  it('r8d0413Level / isR8D0413 一致', () => {
    for (const key of Object.keys(R8D0413)) expect(r8d0413Level(key)).toBe(r8d0413Of(key)!.level)
    const hit = Object.keys(R8D0413).find((k) => r8d0413Level(k) >= 3)!
    expect(isR8D0413(hit)).toBe(true)
    expect(isR8D0413('nope')).toBe(false)
  })

  it('r8d0413Line 含文字', () => {
    const key = Object.keys(R8D0413)[0]
    expect(r8d0413Line(key)).toContain(r8d0413Of(key)!.text)
  })
})
