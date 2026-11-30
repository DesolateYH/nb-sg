import { describe, it, expect } from 'vitest'
import { R8D1617, r8d1617Of, r8d1617Line, r8d1617Level, isR8D1617, r8d1617Ids } from '../shared/social/npcR8d1617'

describe('NPC 执着识', () => {
  it('每人都有执着识记录', () => {
    for (const key of Object.keys(R8D1617)) {
      const v = r8d1617Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1617Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1617)[0]
    const v = r8d1617Of(key)!
    v.text = '污染'
    expect(r8d1617Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1617Of(bad)).toBeNull()
      expect(r8d1617Line(bad)).toBe('')
      expect(r8d1617Level(bad)).toBe(0)
      expect(isR8D1617(bad)).toBe(false)
    }
  })

  it('r8d1617Ids 与表键一致', () => {
    expect(r8d1617Ids()).toEqual(Object.keys(R8D1617))
  })

  it('r8d1617Level / isR8D1617 一致', () => {
    for (const key of Object.keys(R8D1617)) expect(r8d1617Level(key)).toBe(r8d1617Of(key)!.level)
    const hit = Object.keys(R8D1617).find((k) => r8d1617Level(k) >= 2)!
    expect(isR8D1617(hit)).toBe(true)
    expect(isR8D1617('nope')).toBe(false)
  })

  it('r8d1617Line 含文字', () => {
    const key = Object.keys(R8D1617)[0]
    expect(r8d1617Line(key)).toContain(r8d1617Of(key)!.text)
  })
})
