import { describe, it, expect } from 'vitest'
import { R8D2460, r8d2460Of, r8d2460Line, r8d2460Level, isR8D2460, r8d2460Ids } from '../shared/social/npcR8d2460'

describe('NPC 朴实魄', () => {
  it('每人都有朴实魄记录', () => {
    for (const key of Object.keys(R8D2460)) {
      const v = r8d2460Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2460Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2460)[0]
    const v = r8d2460Of(key)!
    v.text = '污染'
    expect(r8d2460Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2460Of(bad)).toBeNull()
      expect(r8d2460Line(bad)).toBe('')
      expect(r8d2460Level(bad)).toBe(0)
      expect(isR8D2460(bad)).toBe(false)
    }
  })

  it('r8d2460Ids 与表键一致', () => {
    expect(r8d2460Ids()).toEqual(Object.keys(R8D2460))
  })

  it('r8d2460Level / isR8D2460 一致', () => {
    for (const key of Object.keys(R8D2460)) expect(r8d2460Level(key)).toBe(r8d2460Of(key)!.level)
    const hit = Object.keys(R8D2460).find((k) => r8d2460Level(k) >= 5)!
    expect(isR8D2460(hit)).toBe(true)
    expect(isR8D2460('nope')).toBe(false)
  })

  it('r8d2460Line 含文字', () => {
    const key = Object.keys(R8D2460)[0]
    expect(r8d2460Line(key)).toContain(r8d2460Of(key)!.text)
  })
})
