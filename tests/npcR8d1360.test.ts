import { describe, it, expect } from 'vitest'
import { R8D1360, r8d1360Of, r8d1360Line, r8d1360Level, isR8D1360, r8d1360Ids } from '../shared/social/npcR8d1360'

describe('NPC 朴实念', () => {
  it('每人都有朴实念记录', () => {
    for (const key of Object.keys(R8D1360)) {
      const v = r8d1360Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1360Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1360)[0]
    const v = r8d1360Of(key)!
    v.text = '污染'
    expect(r8d1360Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1360Of(bad)).toBeNull()
      expect(r8d1360Line(bad)).toBe('')
      expect(r8d1360Level(bad)).toBe(0)
      expect(isR8D1360(bad)).toBe(false)
    }
  })

  it('r8d1360Ids 与表键一致', () => {
    expect(r8d1360Ids()).toEqual(Object.keys(R8D1360))
  })

  it('r8d1360Level / isR8D1360 一致', () => {
    for (const key of Object.keys(R8D1360)) expect(r8d1360Level(key)).toBe(r8d1360Of(key)!.level)
    const hit = Object.keys(R8D1360).find((k) => r8d1360Level(k) >= 5)!
    expect(isR8D1360(hit)).toBe(true)
    expect(isR8D1360('nope')).toBe(false)
  })

  it('r8d1360Line 含文字', () => {
    const key = Object.keys(R8D1360)[0]
    expect(r8d1360Line(key)).toContain(r8d1360Of(key)!.text)
  })
})
