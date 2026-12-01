import { describe, it, expect } from 'vitest'
import { R8D2335, r8d2335Of, r8d2335Line, r8d2335Level, isR8D2335, r8d2335Ids } from '../shared/social/npcR8d2335'

describe('NPC 豁达魂', () => {
  it('每人都有豁达魂记录', () => {
    for (const key of Object.keys(R8D2335)) {
      const v = r8d2335Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2335Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2335)[0]
    const v = r8d2335Of(key)!
    v.text = '污染'
    expect(r8d2335Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2335Of(bad)).toBeNull()
      expect(r8d2335Line(bad)).toBe('')
      expect(r8d2335Level(bad)).toBe(0)
      expect(isR8D2335(bad)).toBe(false)
    }
  })

  it('r8d2335Ids 与表键一致', () => {
    expect(r8d2335Ids()).toEqual(Object.keys(R8D2335))
  })

  it('r8d2335Level / isR8D2335 一致', () => {
    for (const key of Object.keys(R8D2335)) expect(r8d2335Level(key)).toBe(r8d2335Of(key)!.level)
    const hit = Object.keys(R8D2335).find((k) => r8d2335Level(k) >= 5)!
    expect(isR8D2335(hit)).toBe(true)
    expect(isR8D2335('nope')).toBe(false)
  })

  it('r8d2335Line 含文字', () => {
    const key = Object.keys(R8D2335)[0]
    expect(r8d2335Line(key)).toContain(r8d2335Of(key)!.text)
  })
})
