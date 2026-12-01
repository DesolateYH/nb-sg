import { describe, it, expect } from 'vitest'
import { R8D2423, r8d2423Of, r8d2423Line, r8d2423Level, isR8D2423, r8d2423Ids } from '../shared/social/npcR8d2423'

describe('NPC 细致魄', () => {
  it('每人都有细致魄记录', () => {
    for (const key of Object.keys(R8D2423)) {
      const v = r8d2423Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2423Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2423)[0]
    const v = r8d2423Of(key)!
    v.text = '污染'
    expect(r8d2423Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2423Of(bad)).toBeNull()
      expect(r8d2423Line(bad)).toBe('')
      expect(r8d2423Level(bad)).toBe(0)
      expect(isR8D2423(bad)).toBe(false)
    }
  })

  it('r8d2423Ids 与表键一致', () => {
    expect(r8d2423Ids()).toEqual(Object.keys(R8D2423))
  })

  it('r8d2423Level / isR8D2423 一致', () => {
    for (const key of Object.keys(R8D2423)) expect(r8d2423Level(key)).toBe(r8d2423Of(key)!.level)
    const hit = Object.keys(R8D2423).find((k) => r8d2423Level(k) >= 3)!
    expect(isR8D2423(hit)).toBe(true)
    expect(isR8D2423('nope')).toBe(false)
  })

  it('r8d2423Line 含文字', () => {
    const key = Object.keys(R8D2423)[0]
    expect(r8d2423Line(key)).toContain(r8d2423Of(key)!.text)
  })
})
