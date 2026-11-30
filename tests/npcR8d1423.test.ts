import { describe, it, expect } from 'vitest'
import { R8D1423, r8d1423Of, r8d1423Line, r8d1423Level, isR8D1423, r8d1423Ids } from '../shared/social/npcR8d1423'

describe('NPC 细致思', () => {
  it('每人都有细致思记录', () => {
    for (const key of Object.keys(R8D1423)) {
      const v = r8d1423Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1423Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1423)[0]
    const v = r8d1423Of(key)!
    v.text = '污染'
    expect(r8d1423Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1423Of(bad)).toBeNull()
      expect(r8d1423Line(bad)).toBe('')
      expect(r8d1423Level(bad)).toBe(0)
      expect(isR8D1423(bad)).toBe(false)
    }
  })

  it('r8d1423Ids 与表键一致', () => {
    expect(r8d1423Ids()).toEqual(Object.keys(R8D1423))
  })

  it('r8d1423Level / isR8D1423 一致', () => {
    for (const key of Object.keys(R8D1423)) expect(r8d1423Level(key)).toBe(r8d1423Of(key)!.level)
    const hit = Object.keys(R8D1423).find((k) => r8d1423Level(k) >= 3)!
    expect(isR8D1423(hit)).toBe(true)
    expect(isR8D1423('nope')).toBe(false)
  })

  it('r8d1423Line 含文字', () => {
    const key = Object.keys(R8D1423)[0]
    expect(r8d1423Line(key)).toContain(r8d1423Of(key)!.text)
  })
})
