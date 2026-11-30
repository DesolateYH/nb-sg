import { describe, it, expect } from 'vitest'
import { R8D1400, r8d1400Of, r8d1400Line, r8d1400Level, isR8D1400, r8d1400Ids } from '../shared/social/npcR8d1400'

describe('NPC 灵巧念', () => {
  it('每人都有灵巧念记录', () => {
    for (const key of Object.keys(R8D1400)) {
      const v = r8d1400Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1400Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1400)[0]
    const v = r8d1400Of(key)!
    v.text = '污染'
    expect(r8d1400Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1400Of(bad)).toBeNull()
      expect(r8d1400Line(bad)).toBe('')
      expect(r8d1400Level(bad)).toBe(0)
      expect(isR8D1400(bad)).toBe(false)
    }
  })

  it('r8d1400Ids 与表键一致', () => {
    expect(r8d1400Ids()).toEqual(Object.keys(R8D1400))
  })

  it('r8d1400Level / isR8D1400 一致', () => {
    for (const key of Object.keys(R8D1400)) expect(r8d1400Level(key)).toBe(r8d1400Of(key)!.level)
    const hit = Object.keys(R8D1400).find((k) => r8d1400Level(k) >= 5)!
    expect(isR8D1400(hit)).toBe(true)
    expect(isR8D1400('nope')).toBe(false)
  })

  it('r8d1400Line 含文字', () => {
    const key = Object.keys(R8D1400)[0]
    expect(r8d1400Line(key)).toContain(r8d1400Of(key)!.text)
  })
})
