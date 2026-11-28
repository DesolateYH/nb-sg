import { describe, it, expect } from 'vitest'
import { R8D0185, r8d0185Of, r8d0185Line, r8d0185Level, isR8D0185, r8d0185Ids } from '../shared/social/npcR8d0185'

describe('NPC 节俭感', () => {
  it('每人都有节俭感记录', () => {
    for (const key of Object.keys(R8D0185)) {
      const v = r8d0185Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0185Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0185)[0]
    const v = r8d0185Of(key)!
    v.text = '污染'
    expect(r8d0185Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0185Of(bad)).toBeNull()
      expect(r8d0185Line(bad)).toBe('')
      expect(r8d0185Level(bad)).toBe(0)
      expect(isR8D0185(bad)).toBe(false)
    }
  })

  it('r8d0185Ids 与表键一致', () => {
    expect(r8d0185Ids()).toEqual(Object.keys(R8D0185))
  })

  it('r8d0185Level / isR8D0185 一致', () => {
    for (const key of Object.keys(R8D0185)) expect(r8d0185Level(key)).toBe(r8d0185Of(key)!.level)
    const hit = Object.keys(R8D0185).find((k) => r8d0185Level(k) >= 5)!
    expect(isR8D0185(hit)).toBe(true)
    expect(isR8D0185('nope')).toBe(false)
  })

  it('r8d0185Line 含文字', () => {
    const key = Object.keys(R8D0185)[0]
    expect(r8d0185Line(key)).toContain(r8d0185Of(key)!.text)
  })
})
