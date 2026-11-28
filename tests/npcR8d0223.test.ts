import { describe, it, expect } from 'vitest'
import { R8D0223, r8d0223Of, r8d0223Line, r8d0223Level, isR8D0223, r8d0223Ids } from '../shared/social/npcR8d0223'

describe('NPC 细致性', () => {
  it('每人都有细致性记录', () => {
    for (const key of Object.keys(R8D0223)) {
      const v = r8d0223Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0223Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0223)[0]
    const v = r8d0223Of(key)!
    v.text = '污染'
    expect(r8d0223Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0223Of(bad)).toBeNull()
      expect(r8d0223Line(bad)).toBe('')
      expect(r8d0223Level(bad)).toBe(0)
      expect(isR8D0223(bad)).toBe(false)
    }
  })

  it('r8d0223Ids 与表键一致', () => {
    expect(r8d0223Ids()).toEqual(Object.keys(R8D0223))
  })

  it('r8d0223Level / isR8D0223 一致', () => {
    for (const key of Object.keys(R8D0223)) expect(r8d0223Level(key)).toBe(r8d0223Of(key)!.level)
    const hit = Object.keys(R8D0223).find((k) => r8d0223Level(k) >= 3)!
    expect(isR8D0223(hit)).toBe(true)
    expect(isR8D0223('nope')).toBe(false)
  })

  it('r8d0223Line 含文字', () => {
    const key = Object.keys(R8D0223)[0]
    expect(r8d0223Line(key)).toContain(r8d0223Of(key)!.text)
  })
})
