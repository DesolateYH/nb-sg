import { describe, it, expect } from 'vitest'
import { R8D0159, r8d0159Of, r8d0159Line, r8d0159Level, isR8D0159, r8d0159Ids } from '../shared/social/npcR8d0159'

describe('NPC 纯真感', () => {
  it('每人都有纯真感记录', () => {
    for (const key of Object.keys(R8D0159)) {
      const v = r8d0159Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0159Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0159)[0]
    const v = r8d0159Of(key)!
    v.text = '污染'
    expect(r8d0159Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0159Of(bad)).toBeNull()
      expect(r8d0159Line(bad)).toBe('')
      expect(r8d0159Level(bad)).toBe(0)
      expect(isR8D0159(bad)).toBe(false)
    }
  })

  it('r8d0159Ids 与表键一致', () => {
    expect(r8d0159Ids()).toEqual(Object.keys(R8D0159))
  })

  it('r8d0159Level / isR8D0159 一致', () => {
    for (const key of Object.keys(R8D0159)) expect(r8d0159Level(key)).toBe(r8d0159Of(key)!.level)
    const hit = Object.keys(R8D0159).find((k) => r8d0159Level(k) >= 4)!
    expect(isR8D0159(hit)).toBe(true)
    expect(isR8D0159('nope')).toBe(false)
  })

  it('r8d0159Line 含文字', () => {
    const key = Object.keys(R8D0159)[0]
    expect(r8d0159Line(key)).toContain(r8d0159Of(key)!.text)
  })
})
