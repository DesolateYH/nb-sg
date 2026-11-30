import { describe, it, expect } from 'vitest'
import { R8D1332, r8d1332Of, r8d1332Line, r8d1332Level, isR8D1332, r8d1332Ids } from '../shared/social/npcR8d1332'

describe('NPC 热情念', () => {
  it('每人都有热情念记录', () => {
    for (const key of Object.keys(R8D1332)) {
      const v = r8d1332Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1332Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1332)[0]
    const v = r8d1332Of(key)!
    v.text = '污染'
    expect(r8d1332Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1332Of(bad)).toBeNull()
      expect(r8d1332Line(bad)).toBe('')
      expect(r8d1332Level(bad)).toBe(0)
      expect(isR8D1332(bad)).toBe(false)
    }
  })

  it('r8d1332Ids 与表键一致', () => {
    expect(r8d1332Ids()).toEqual(Object.keys(R8D1332))
  })

  it('r8d1332Level / isR8D1332 一致', () => {
    for (const key of Object.keys(R8D1332)) expect(r8d1332Level(key)).toBe(r8d1332Of(key)!.level)
    const hit = Object.keys(R8D1332).find((k) => r8d1332Level(k) >= 2)!
    expect(isR8D1332(hit)).toBe(true)
    expect(isR8D1332('nope')).toBe(false)
  })

  it('r8d1332Line 含文字', () => {
    const key = Object.keys(R8D1332)[0]
    expect(r8d1332Line(key)).toContain(r8d1332Of(key)!.text)
  })
})
