import { describe, it, expect } from 'vitest'
import { R8D1186, r8d1186Of, r8d1186Line, r8d1186Level, isR8D1186, r8d1186Ids } from '../shared/social/npcR8d1186'

describe('NPC 节约情', () => {
  it('每人都有节约情记录', () => {
    for (const key of Object.keys(R8D1186)) {
      const v = r8d1186Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1186Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1186)[0]
    const v = r8d1186Of(key)!
    v.text = '污染'
    expect(r8d1186Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1186Of(bad)).toBeNull()
      expect(r8d1186Line(bad)).toBe('')
      expect(r8d1186Level(bad)).toBe(0)
      expect(isR8D1186(bad)).toBe(false)
    }
  })

  it('r8d1186Ids 与表键一致', () => {
    expect(r8d1186Ids()).toEqual(Object.keys(R8D1186))
  })

  it('r8d1186Level / isR8D1186 一致', () => {
    for (const key of Object.keys(R8D1186)) expect(r8d1186Level(key)).toBe(r8d1186Of(key)!.level)
    const hit = Object.keys(R8D1186).find((k) => r8d1186Level(k) >= 1)!
    expect(isR8D1186(hit)).toBe(true)
    expect(isR8D1186('nope')).toBe(false)
  })

  it('r8d1186Line 含文字', () => {
    const key = Object.keys(R8D1186)[0]
    expect(r8d1186Line(key)).toContain(r8d1186Of(key)!.text)
  })
})
