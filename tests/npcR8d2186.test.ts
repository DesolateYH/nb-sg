import { describe, it, expect } from 'vitest'
import { R8D2186, r8d2186Of, r8d2186Line, r8d2186Level, isR8D2186, r8d2186Ids } from '../shared/social/npcR8d2186'

describe('NPC 节约姿', () => {
  it('每人都有节约姿记录', () => {
    for (const key of Object.keys(R8D2186)) {
      const v = r8d2186Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2186Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2186)[0]
    const v = r8d2186Of(key)!
    v.text = '污染'
    expect(r8d2186Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2186Of(bad)).toBeNull()
      expect(r8d2186Line(bad)).toBe('')
      expect(r8d2186Level(bad)).toBe(0)
      expect(isR8D2186(bad)).toBe(false)
    }
  })

  it('r8d2186Ids 与表键一致', () => {
    expect(r8d2186Ids()).toEqual(Object.keys(R8D2186))
  })

  it('r8d2186Level / isR8D2186 一致', () => {
    for (const key of Object.keys(R8D2186)) expect(r8d2186Level(key)).toBe(r8d2186Of(key)!.level)
    const hit = Object.keys(R8D2186).find((k) => r8d2186Level(k) >= 1)!
    expect(isR8D2186(hit)).toBe(true)
    expect(isR8D2186('nope')).toBe(false)
  })

  it('r8d2186Line 含文字', () => {
    const key = Object.keys(R8D2186)[0]
    expect(r8d2186Line(key)).toContain(r8d2186Of(key)!.text)
  })
})
