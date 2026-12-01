import { describe, it, expect } from 'vitest'
import { R8D2185, r8d2185Of, r8d2185Line, r8d2185Level, isR8D2185, r8d2185Ids } from '../shared/social/npcR8d2185'

describe('NPC 节俭姿', () => {
  it('每人都有节俭姿记录', () => {
    for (const key of Object.keys(R8D2185)) {
      const v = r8d2185Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2185Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2185)[0]
    const v = r8d2185Of(key)!
    v.text = '污染'
    expect(r8d2185Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2185Of(bad)).toBeNull()
      expect(r8d2185Line(bad)).toBe('')
      expect(r8d2185Level(bad)).toBe(0)
      expect(isR8D2185(bad)).toBe(false)
    }
  })

  it('r8d2185Ids 与表键一致', () => {
    expect(r8d2185Ids()).toEqual(Object.keys(R8D2185))
  })

  it('r8d2185Level / isR8D2185 一致', () => {
    for (const key of Object.keys(R8D2185)) expect(r8d2185Level(key)).toBe(r8d2185Of(key)!.level)
    const hit = Object.keys(R8D2185).find((k) => r8d2185Level(k) >= 5)!
    expect(isR8D2185(hit)).toBe(true)
    expect(isR8D2185('nope')).toBe(false)
  })

  it('r8d2185Line 含文字', () => {
    const key = Object.keys(R8D2185)[0]
    expect(r8d2185Line(key)).toContain(r8d2185Of(key)!.text)
  })
})
