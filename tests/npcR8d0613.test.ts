import { describe, it, expect } from 'vitest'
import { R8D0613, r8d0613Of, r8d0613Line, r8d0613Level, isR8D0613, r8d0613Ids } from '../shared/social/npcR8d0613'

describe('NPC 果断韵', () => {
  it('每人都有果断韵记录', () => {
    for (const key of Object.keys(R8D0613)) {
      const v = r8d0613Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0613Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0613)[0]
    const v = r8d0613Of(key)!
    v.text = '污染'
    expect(r8d0613Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0613Of(bad)).toBeNull()
      expect(r8d0613Line(bad)).toBe('')
      expect(r8d0613Level(bad)).toBe(0)
      expect(isR8D0613(bad)).toBe(false)
    }
  })

  it('r8d0613Ids 与表键一致', () => {
    expect(r8d0613Ids()).toEqual(Object.keys(R8D0613))
  })

  it('r8d0613Level / isR8D0613 一致', () => {
    for (const key of Object.keys(R8D0613)) expect(r8d0613Level(key)).toBe(r8d0613Of(key)!.level)
    const hit = Object.keys(R8D0613).find((k) => r8d0613Level(k) >= 3)!
    expect(isR8D0613(hit)).toBe(true)
    expect(isR8D0613('nope')).toBe(false)
  })

  it('r8d0613Line 含文字', () => {
    const key = Object.keys(R8D0613)[0]
    expect(r8d0613Line(key)).toContain(r8d0613Of(key)!.text)
  })
})
