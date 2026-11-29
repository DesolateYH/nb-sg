import { describe, it, expect } from 'vitest'
import { R8D0813, r8d0813Of, r8d0813Line, r8d0813Level, isR8D0813, r8d0813Ids } from '../shared/social/npcR8d0813'

describe('NPC 果断胆', () => {
  it('每人都有果断胆记录', () => {
    for (const key of Object.keys(R8D0813)) {
      const v = r8d0813Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0813Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0813)[0]
    const v = r8d0813Of(key)!
    v.text = '污染'
    expect(r8d0813Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0813Of(bad)).toBeNull()
      expect(r8d0813Line(bad)).toBe('')
      expect(r8d0813Level(bad)).toBe(0)
      expect(isR8D0813(bad)).toBe(false)
    }
  })

  it('r8d0813Ids 与表键一致', () => {
    expect(r8d0813Ids()).toEqual(Object.keys(R8D0813))
  })

  it('r8d0813Level / isR8D0813 一致', () => {
    for (const key of Object.keys(R8D0813)) expect(r8d0813Level(key)).toBe(r8d0813Of(key)!.level)
    const hit = Object.keys(R8D0813).find((k) => r8d0813Level(k) >= 3)!
    expect(isR8D0813(hit)).toBe(true)
    expect(isR8D0813('nope')).toBe(false)
  })

  it('r8d0813Line 含文字', () => {
    const key = Object.keys(R8D0813)[0]
    expect(r8d0813Line(key)).toContain(r8d0813Of(key)!.text)
  })
})
