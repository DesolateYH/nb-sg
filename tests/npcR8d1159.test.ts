import { describe, it, expect } from 'vitest'
import { R8D1159, r8d1159Of, r8d1159Line, r8d1159Level, isR8D1159, r8d1159Ids } from '../shared/social/npcR8d1159'

describe('NPC 纯真情', () => {
  it('每人都有纯真情记录', () => {
    for (const key of Object.keys(R8D1159)) {
      const v = r8d1159Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1159Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1159)[0]
    const v = r8d1159Of(key)!
    v.text = '污染'
    expect(r8d1159Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1159Of(bad)).toBeNull()
      expect(r8d1159Line(bad)).toBe('')
      expect(r8d1159Level(bad)).toBe(0)
      expect(isR8D1159(bad)).toBe(false)
    }
  })

  it('r8d1159Ids 与表键一致', () => {
    expect(r8d1159Ids()).toEqual(Object.keys(R8D1159))
  })

  it('r8d1159Level / isR8D1159 一致', () => {
    for (const key of Object.keys(R8D1159)) expect(r8d1159Level(key)).toBe(r8d1159Of(key)!.level)
    const hit = Object.keys(R8D1159).find((k) => r8d1159Level(k) >= 4)!
    expect(isR8D1159(hit)).toBe(true)
    expect(isR8D1159('nope')).toBe(false)
  })

  it('r8d1159Line 含文字', () => {
    const key = Object.keys(R8D1159)[0]
    expect(r8d1159Line(key)).toContain(r8d1159Of(key)!.text)
  })
})
