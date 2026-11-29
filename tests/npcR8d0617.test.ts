import { describe, it, expect } from 'vitest'
import { R8D0617, r8d0617Of, r8d0617Line, r8d0617Level, isR8D0617, r8d0617Ids } from '../shared/social/npcR8d0617'

describe('NPC 执着韵', () => {
  it('每人都有执着韵记录', () => {
    for (const key of Object.keys(R8D0617)) {
      const v = r8d0617Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0617Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0617)[0]
    const v = r8d0617Of(key)!
    v.text = '污染'
    expect(r8d0617Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0617Of(bad)).toBeNull()
      expect(r8d0617Line(bad)).toBe('')
      expect(r8d0617Level(bad)).toBe(0)
      expect(isR8D0617(bad)).toBe(false)
    }
  })

  it('r8d0617Ids 与表键一致', () => {
    expect(r8d0617Ids()).toEqual(Object.keys(R8D0617))
  })

  it('r8d0617Level / isR8D0617 一致', () => {
    for (const key of Object.keys(R8D0617)) expect(r8d0617Level(key)).toBe(r8d0617Of(key)!.level)
    const hit = Object.keys(R8D0617).find((k) => r8d0617Level(k) >= 2)!
    expect(isR8D0617(hit)).toBe(true)
    expect(isR8D0617('nope')).toBe(false)
  })

  it('r8d0617Line 含文字', () => {
    const key = Object.keys(R8D0617)[0]
    expect(r8d0617Line(key)).toContain(r8d0617Of(key)!.text)
  })
})
