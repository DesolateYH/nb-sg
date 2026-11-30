import { describe, it, expect } from 'vitest'
import { R8D1237, r8d1237Of, r8d1237Line, r8d1237Level, isR8D1237, r8d1237Ids } from '../shared/social/npcR8d1237'

describe('NPC 宽容意', () => {
  it('每人都有宽容意记录', () => {
    for (const key of Object.keys(R8D1237)) {
      const v = r8d1237Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1237Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1237)[0]
    const v = r8d1237Of(key)!
    v.text = '污染'
    expect(r8d1237Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1237Of(bad)).toBeNull()
      expect(r8d1237Line(bad)).toBe('')
      expect(r8d1237Level(bad)).toBe(0)
      expect(isR8D1237(bad)).toBe(false)
    }
  })

  it('r8d1237Ids 与表键一致', () => {
    expect(r8d1237Ids()).toEqual(Object.keys(R8D1237))
  })

  it('r8d1237Level / isR8D1237 一致', () => {
    for (const key of Object.keys(R8D1237)) expect(r8d1237Level(key)).toBe(r8d1237Of(key)!.level)
    const hit = Object.keys(R8D1237).find((k) => r8d1237Level(k) >= 2)!
    expect(isR8D1237(hit)).toBe(true)
    expect(isR8D1237('nope')).toBe(false)
  })

  it('r8d1237Line 含文字', () => {
    const key = Object.keys(R8D1237)[0]
    expect(r8d1237Line(key)).toContain(r8d1237Of(key)!.text)
  })
})
