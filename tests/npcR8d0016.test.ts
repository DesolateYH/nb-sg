import { describe, it, expect } from 'vitest'
import { R8D0016, r8d0016Of, r8d0016Line, r8d0016Level, isR8D0016, r8d0016Ids } from '../shared/social/npcR8d0016'

describe('NPC 倔强度', () => {
  it('每人都有倔强度记录', () => {
    for (const key of Object.keys(R8D0016)) {
      const v = r8d0016Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0016Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0016)[0]
    const v = r8d0016Of(key)!
    v.text = '污染'
    expect(r8d0016Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0016Of(bad)).toBeNull()
      expect(r8d0016Line(bad)).toBe('')
      expect(r8d0016Level(bad)).toBe(0)
      expect(isR8D0016(bad)).toBe(false)
    }
  })

  it('r8d0016Ids 与表键一致', () => {
    expect(r8d0016Ids()).toEqual(Object.keys(R8D0016))
  })

  it('r8d0016Level / isR8D0016 一致', () => {
    for (const key of Object.keys(R8D0016)) expect(r8d0016Level(key)).toBe(r8d0016Of(key)!.level)
    const hit = Object.keys(R8D0016).find((k) => r8d0016Level(k) >= 1)!
    expect(isR8D0016(hit)).toBe(true)
    expect(isR8D0016('nope')).toBe(false)
  })

  it('r8d0016Line 含文字', () => {
    const key = Object.keys(R8D0016)[0]
    expect(r8d0016Line(key)).toContain(r8d0016Of(key)!.text)
  })
})
