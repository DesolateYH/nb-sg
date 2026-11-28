import { describe, it, expect } from 'vitest'
import { R8D0456, r8d0456Of, r8d0456Line, r8d0456Level, isR8D0456, r8d0456Ids } from '../shared/social/npcR8d0456'

describe('NPC 仁厚气', () => {
  it('每人都有仁厚气记录', () => {
    for (const key of Object.keys(R8D0456)) {
      const v = r8d0456Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0456Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0456)[0]
    const v = r8d0456Of(key)!
    v.text = '污染'
    expect(r8d0456Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0456Of(bad)).toBeNull()
      expect(r8d0456Line(bad)).toBe('')
      expect(r8d0456Level(bad)).toBe(0)
      expect(isR8D0456(bad)).toBe(false)
    }
  })

  it('r8d0456Ids 与表键一致', () => {
    expect(r8d0456Ids()).toEqual(Object.keys(R8D0456))
  })

  it('r8d0456Level / isR8D0456 一致', () => {
    for (const key of Object.keys(R8D0456)) expect(r8d0456Level(key)).toBe(r8d0456Of(key)!.level)
    const hit = Object.keys(R8D0456).find((k) => r8d0456Level(k) >= 1)!
    expect(isR8D0456(hit)).toBe(true)
    expect(isR8D0456('nope')).toBe(false)
  })

  it('r8d0456Line 含文字', () => {
    const key = Object.keys(R8D0456)[0]
    expect(r8d0456Line(key)).toContain(r8d0456Of(key)!.text)
  })
})
