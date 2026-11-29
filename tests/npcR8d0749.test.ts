import { describe, it, expect } from 'vitest'
import { R8D0749, r8d0749Of, r8d0749Line, r8d0749Level, isR8D0749, r8d0749Ids } from '../shared/social/npcR8d0749'

describe('NPC 圆滑骨', () => {
  it('每人都有圆滑骨记录', () => {
    for (const key of Object.keys(R8D0749)) {
      const v = r8d0749Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0749Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0749)[0]
    const v = r8d0749Of(key)!
    v.text = '污染'
    expect(r8d0749Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0749Of(bad)).toBeNull()
      expect(r8d0749Line(bad)).toBe('')
      expect(r8d0749Level(bad)).toBe(0)
      expect(isR8D0749(bad)).toBe(false)
    }
  })

  it('r8d0749Ids 与表键一致', () => {
    expect(r8d0749Ids()).toEqual(Object.keys(R8D0749))
  })

  it('r8d0749Level / isR8D0749 一致', () => {
    for (const key of Object.keys(R8D0749)) expect(r8d0749Level(key)).toBe(r8d0749Of(key)!.level)
    const hit = Object.keys(R8D0749).find((k) => r8d0749Level(k) >= 4)!
    expect(isR8D0749(hit)).toBe(true)
    expect(isR8D0749('nope')).toBe(false)
  })

  it('r8d0749Line 含文字', () => {
    const key = Object.keys(R8D0749)[0]
    expect(r8d0749Line(key)).toContain(r8d0749Of(key)!.text)
  })
})
