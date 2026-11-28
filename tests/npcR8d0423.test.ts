import { describe, it, expect } from 'vitest'
import { R8D0423, r8d0423Of, r8d0423Line, r8d0423Level, isR8D0423, r8d0423Ids } from '../shared/social/npcR8d0423'

describe('NPC 细致气', () => {
  it('每人都有细致气记录', () => {
    for (const key of Object.keys(R8D0423)) {
      const v = r8d0423Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0423Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0423)[0]
    const v = r8d0423Of(key)!
    v.text = '污染'
    expect(r8d0423Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0423Of(bad)).toBeNull()
      expect(r8d0423Line(bad)).toBe('')
      expect(r8d0423Level(bad)).toBe(0)
      expect(isR8D0423(bad)).toBe(false)
    }
  })

  it('r8d0423Ids 与表键一致', () => {
    expect(r8d0423Ids()).toEqual(Object.keys(R8D0423))
  })

  it('r8d0423Level / isR8D0423 一致', () => {
    for (const key of Object.keys(R8D0423)) expect(r8d0423Level(key)).toBe(r8d0423Of(key)!.level)
    const hit = Object.keys(R8D0423).find((k) => r8d0423Level(k) >= 3)!
    expect(isR8D0423(hit)).toBe(true)
    expect(isR8D0423('nope')).toBe(false)
  })

  it('r8d0423Line 含文字', () => {
    const key = Object.keys(R8D0423)[0]
    expect(r8d0423Line(key)).toContain(r8d0423Of(key)!.text)
  })
})
