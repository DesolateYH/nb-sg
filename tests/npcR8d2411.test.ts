import { describe, it, expect } from 'vitest'
import { R8D2411, r8d2411Of, r8d2411Line, r8d2411Level, isR8D2411, r8d2411Ids } from '../shared/social/npcR8d2411'

describe('NPC 从容魄', () => {
  it('每人都有从容魄记录', () => {
    for (const key of Object.keys(R8D2411)) {
      const v = r8d2411Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2411Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2411)[0]
    const v = r8d2411Of(key)!
    v.text = '污染'
    expect(r8d2411Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2411Of(bad)).toBeNull()
      expect(r8d2411Line(bad)).toBe('')
      expect(r8d2411Level(bad)).toBe(0)
      expect(isR8D2411(bad)).toBe(false)
    }
  })

  it('r8d2411Ids 与表键一致', () => {
    expect(r8d2411Ids()).toEqual(Object.keys(R8D2411))
  })

  it('r8d2411Level / isR8D2411 一致', () => {
    for (const key of Object.keys(R8D2411)) expect(r8d2411Level(key)).toBe(r8d2411Of(key)!.level)
    const hit = Object.keys(R8D2411).find((k) => r8d2411Level(k) >= 1)!
    expect(isR8D2411(hit)).toBe(true)
    expect(isR8D2411('nope')).toBe(false)
  })

  it('r8d2411Line 含文字', () => {
    const key = Object.keys(R8D2411)[0]
    expect(r8d2411Line(key)).toContain(r8d2411Of(key)!.text)
  })
})
