import { describe, it, expect } from 'vitest'
import { R8D0400, r8d0400Of, r8d0400Line, r8d0400Level, isR8D0400, r8d0400Ids } from '../shared/social/npcR8d0400'

describe('NPC 灵巧心', () => {
  it('每人都有灵巧心记录', () => {
    for (const key of Object.keys(R8D0400)) {
      const v = r8d0400Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0400Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0400)[0]
    const v = r8d0400Of(key)!
    v.text = '污染'
    expect(r8d0400Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0400Of(bad)).toBeNull()
      expect(r8d0400Line(bad)).toBe('')
      expect(r8d0400Level(bad)).toBe(0)
      expect(isR8D0400(bad)).toBe(false)
    }
  })

  it('r8d0400Ids 与表键一致', () => {
    expect(r8d0400Ids()).toEqual(Object.keys(R8D0400))
  })

  it('r8d0400Level / isR8D0400 一致', () => {
    for (const key of Object.keys(R8D0400)) expect(r8d0400Level(key)).toBe(r8d0400Of(key)!.level)
    const hit = Object.keys(R8D0400).find((k) => r8d0400Level(k) >= 5)!
    expect(isR8D0400(hit)).toBe(true)
    expect(isR8D0400('nope')).toBe(false)
  })

  it('r8d0400Line 含文字', () => {
    const key = Object.keys(R8D0400)[0]
    expect(r8d0400Line(key)).toContain(r8d0400Of(key)!.text)
  })
})
