import { describe, it, expect } from 'vitest'
import { R8D2617, r8d2617Of, r8d2617Line, r8d2617Level, isR8D2617, r8d2617Ids } from '../shared/social/npcR8d2617'

describe('NPC 执着韧', () => {
  it('每人都有执着韧记录', () => {
    for (const key of Object.keys(R8D2617)) {
      const v = r8d2617Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2617Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2617)[0]
    const v = r8d2617Of(key)!
    v.text = '污染'
    expect(r8d2617Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2617Of(bad)).toBeNull()
      expect(r8d2617Line(bad)).toBe('')
      expect(r8d2617Level(bad)).toBe(0)
      expect(isR8D2617(bad)).toBe(false)
    }
  })

  it('r8d2617Ids 与表键一致', () => {
    expect(r8d2617Ids()).toEqual(Object.keys(R8D2617))
  })

  it('r8d2617Level / isR8D2617 一致', () => {
    for (const key of Object.keys(R8D2617)) expect(r8d2617Level(key)).toBe(r8d2617Of(key)!.level)
    const hit = Object.keys(R8D2617).find((k) => r8d2617Level(k) >= 2)!
    expect(isR8D2617(hit)).toBe(true)
    expect(isR8D2617('nope')).toBe(false)
  })

  it('r8d2617Line 含文字', () => {
    const key = Object.keys(R8D2617)[0]
    expect(r8d2617Line(key)).toContain(r8d2617Of(key)!.text)
  })
})
