import { describe, it, expect } from 'vitest'
import { R8D2391, r8d2391Of, r8d2391Line, r8d2391Level, isR8D2391, r8d2391Ids } from '../shared/social/npcR8d2391'

describe('NPC 负责魂', () => {
  it('每人都有负责魂记录', () => {
    for (const key of Object.keys(R8D2391)) {
      const v = r8d2391Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2391Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2391)[0]
    const v = r8d2391Of(key)!
    v.text = '污染'
    expect(r8d2391Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2391Of(bad)).toBeNull()
      expect(r8d2391Line(bad)).toBe('')
      expect(r8d2391Level(bad)).toBe(0)
      expect(isR8D2391(bad)).toBe(false)
    }
  })

  it('r8d2391Ids 与表键一致', () => {
    expect(r8d2391Ids()).toEqual(Object.keys(R8D2391))
  })

  it('r8d2391Level / isR8D2391 一致', () => {
    for (const key of Object.keys(R8D2391)) expect(r8d2391Level(key)).toBe(r8d2391Of(key)!.level)
    const hit = Object.keys(R8D2391).find((k) => r8d2391Level(k) >= 1)!
    expect(isR8D2391(hit)).toBe(true)
    expect(isR8D2391('nope')).toBe(false)
  })

  it('r8d2391Line 含文字', () => {
    const key = Object.keys(R8D2391)[0]
    expect(r8d2391Line(key)).toContain(r8d2391Of(key)!.text)
  })
})
