import { describe, it, expect } from 'vitest'
import { R8D1335, r8d1335Of, r8d1335Line, r8d1335Level, isR8D1335, r8d1335Ids } from '../shared/social/npcR8d1335'

describe('NPC 豁达念', () => {
  it('每人都有豁达念记录', () => {
    for (const key of Object.keys(R8D1335)) {
      const v = r8d1335Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1335Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1335)[0]
    const v = r8d1335Of(key)!
    v.text = '污染'
    expect(r8d1335Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1335Of(bad)).toBeNull()
      expect(r8d1335Line(bad)).toBe('')
      expect(r8d1335Level(bad)).toBe(0)
      expect(isR8D1335(bad)).toBe(false)
    }
  })

  it('r8d1335Ids 与表键一致', () => {
    expect(r8d1335Ids()).toEqual(Object.keys(R8D1335))
  })

  it('r8d1335Level / isR8D1335 一致', () => {
    for (const key of Object.keys(R8D1335)) expect(r8d1335Level(key)).toBe(r8d1335Of(key)!.level)
    const hit = Object.keys(R8D1335).find((k) => r8d1335Level(k) >= 5)!
    expect(isR8D1335(hit)).toBe(true)
    expect(isR8D1335('nope')).toBe(false)
  })

  it('r8d1335Line 含文字', () => {
    const key = Object.keys(R8D1335)[0]
    expect(r8d1335Line(key)).toContain(r8d1335Of(key)!.text)
  })
})
