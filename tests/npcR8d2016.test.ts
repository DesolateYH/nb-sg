import { describe, it, expect } from 'vitest'
import { R8D2016, r8d2016Of, r8d2016Line, r8d2016Level, isR8D2016, r8d2016Ids } from '../shared/social/npcR8d2016'

describe('NPC 倔强风', () => {
  it('每人都有倔强风记录', () => {
    for (const key of Object.keys(R8D2016)) {
      const v = r8d2016Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2016Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2016)[0]
    const v = r8d2016Of(key)!
    v.text = '污染'
    expect(r8d2016Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2016Of(bad)).toBeNull()
      expect(r8d2016Line(bad)).toBe('')
      expect(r8d2016Level(bad)).toBe(0)
      expect(isR8D2016(bad)).toBe(false)
    }
  })

  it('r8d2016Ids 与表键一致', () => {
    expect(r8d2016Ids()).toEqual(Object.keys(R8D2016))
  })

  it('r8d2016Level / isR8D2016 一致', () => {
    for (const key of Object.keys(R8D2016)) expect(r8d2016Level(key)).toBe(r8d2016Of(key)!.level)
    const hit = Object.keys(R8D2016).find((k) => r8d2016Level(k) >= 1)!
    expect(isR8D2016(hit)).toBe(true)
    expect(isR8D2016('nope')).toBe(false)
  })

  it('r8d2016Line 含文字', () => {
    const key = Object.keys(R8D2016)[0]
    expect(r8d2016Line(key)).toContain(r8d2016Of(key)!.text)
  })
})
