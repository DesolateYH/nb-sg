import { describe, it, expect } from 'vitest'
import { R8D0176, r8d0176Of, r8d0176Line, r8d0176Level, isR8D0176, r8d0176Ids } from '../shared/social/npcR8d0176'

describe('NPC 直率感', () => {
  it('每人都有直率感记录', () => {
    for (const key of Object.keys(R8D0176)) {
      const v = r8d0176Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0176Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0176)[0]
    const v = r8d0176Of(key)!
    v.text = '污染'
    expect(r8d0176Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0176Of(bad)).toBeNull()
      expect(r8d0176Line(bad)).toBe('')
      expect(r8d0176Level(bad)).toBe(0)
      expect(isR8D0176(bad)).toBe(false)
    }
  })

  it('r8d0176Ids 与表键一致', () => {
    expect(r8d0176Ids()).toEqual(Object.keys(R8D0176))
  })

  it('r8d0176Level / isR8D0176 一致', () => {
    for (const key of Object.keys(R8D0176)) expect(r8d0176Level(key)).toBe(r8d0176Of(key)!.level)
    const hit = Object.keys(R8D0176).find((k) => r8d0176Level(k) >= 1)!
    expect(isR8D0176(hit)).toBe(true)
    expect(isR8D0176('nope')).toBe(false)
  })

  it('r8d0176Line 含文字', () => {
    const key = Object.keys(R8D0176)[0]
    expect(r8d0176Line(key)).toContain(r8d0176Of(key)!.text)
  })
})
