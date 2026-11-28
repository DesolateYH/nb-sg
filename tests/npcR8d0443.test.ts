import { describe, it, expect } from 'vitest'
import { R8D0443, r8d0443Of, r8d0443Line, r8d0443Level, isR8D0443, r8d0443Ids } from '../shared/social/npcR8d0443'

describe('NPC 谨慎气', () => {
  it('每人都有谨慎气记录', () => {
    for (const key of Object.keys(R8D0443)) {
      const v = r8d0443Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0443Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0443)[0]
    const v = r8d0443Of(key)!
    v.text = '污染'
    expect(r8d0443Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0443Of(bad)).toBeNull()
      expect(r8d0443Line(bad)).toBe('')
      expect(r8d0443Level(bad)).toBe(0)
      expect(isR8D0443(bad)).toBe(false)
    }
  })

  it('r8d0443Ids 与表键一致', () => {
    expect(r8d0443Ids()).toEqual(Object.keys(R8D0443))
  })

  it('r8d0443Level / isR8D0443 一致', () => {
    for (const key of Object.keys(R8D0443)) expect(r8d0443Level(key)).toBe(r8d0443Of(key)!.level)
    const hit = Object.keys(R8D0443).find((k) => r8d0443Level(k) >= 3)!
    expect(isR8D0443(hit)).toBe(true)
    expect(isR8D0443('nope')).toBe(false)
  })

  it('r8d0443Line 含文字', () => {
    const key = Object.keys(R8D0443)[0]
    expect(r8d0443Line(key)).toContain(r8d0443Of(key)!.text)
  })
})
