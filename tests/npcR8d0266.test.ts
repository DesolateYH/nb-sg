import { describe, it, expect } from 'vitest'
import { R8D0266, r8d0266Of, r8d0266Line, r8d0266Level, isR8D0266, r8d0266Ids } from '../shared/social/npcR8d0266'

describe('NPC 自强性', () => {
  it('每人都有自强性记录', () => {
    for (const key of Object.keys(R8D0266)) {
      const v = r8d0266Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0266Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0266)[0]
    const v = r8d0266Of(key)!
    v.text = '污染'
    expect(r8d0266Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0266Of(bad)).toBeNull()
      expect(r8d0266Line(bad)).toBe('')
      expect(r8d0266Level(bad)).toBe(0)
      expect(isR8D0266(bad)).toBe(false)
    }
  })

  it('r8d0266Ids 与表键一致', () => {
    expect(r8d0266Ids()).toEqual(Object.keys(R8D0266))
  })

  it('r8d0266Level / isR8D0266 一致', () => {
    for (const key of Object.keys(R8D0266)) expect(r8d0266Level(key)).toBe(r8d0266Of(key)!.level)
    const hit = Object.keys(R8D0266).find((k) => r8d0266Level(k) >= 1)!
    expect(isR8D0266(hit)).toBe(true)
    expect(isR8D0266('nope')).toBe(false)
  })

  it('r8d0266Line 含文字', () => {
    const key = Object.keys(R8D0266)[0]
    expect(r8d0266Line(key)).toContain(r8d0266Of(key)!.text)
  })
})
