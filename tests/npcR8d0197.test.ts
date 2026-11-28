import { describe, it, expect } from 'vitest'
import { R8D0197, r8d0197Of, r8d0197Line, r8d0197Level, isR8D0197, r8d0197Ids } from '../shared/social/npcR8d0197'

describe('NPC 恒心感', () => {
  it('每人都有恒心感记录', () => {
    for (const key of Object.keys(R8D0197)) {
      const v = r8d0197Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0197Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0197)[0]
    const v = r8d0197Of(key)!
    v.text = '污染'
    expect(r8d0197Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0197Of(bad)).toBeNull()
      expect(r8d0197Line(bad)).toBe('')
      expect(r8d0197Level(bad)).toBe(0)
      expect(isR8D0197(bad)).toBe(false)
    }
  })

  it('r8d0197Ids 与表键一致', () => {
    expect(r8d0197Ids()).toEqual(Object.keys(R8D0197))
  })

  it('r8d0197Level / isR8D0197 一致', () => {
    for (const key of Object.keys(R8D0197)) expect(r8d0197Level(key)).toBe(r8d0197Of(key)!.level)
    const hit = Object.keys(R8D0197).find((k) => r8d0197Level(k) >= 2)!
    expect(isR8D0197(hit)).toBe(true)
    expect(isR8D0197('nope')).toBe(false)
  })

  it('r8d0197Line 含文字', () => {
    const key = Object.keys(R8D0197)[0]
    expect(r8d0197Line(key)).toContain(r8d0197Of(key)!.text)
  })
})
