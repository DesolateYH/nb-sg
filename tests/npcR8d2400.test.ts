import { describe, it, expect } from 'vitest'
import { R8D2400, r8d2400Of, r8d2400Line, r8d2400Level, isR8D2400, r8d2400Ids } from '../shared/social/npcR8d2400'

describe('NPC 灵巧魂', () => {
  it('每人都有灵巧魂记录', () => {
    for (const key of Object.keys(R8D2400)) {
      const v = r8d2400Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2400Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2400)[0]
    const v = r8d2400Of(key)!
    v.text = '污染'
    expect(r8d2400Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2400Of(bad)).toBeNull()
      expect(r8d2400Line(bad)).toBe('')
      expect(r8d2400Level(bad)).toBe(0)
      expect(isR8D2400(bad)).toBe(false)
    }
  })

  it('r8d2400Ids 与表键一致', () => {
    expect(r8d2400Ids()).toEqual(Object.keys(R8D2400))
  })

  it('r8d2400Level / isR8D2400 一致', () => {
    for (const key of Object.keys(R8D2400)) expect(r8d2400Level(key)).toBe(r8d2400Of(key)!.level)
    const hit = Object.keys(R8D2400).find((k) => r8d2400Level(k) >= 5)!
    expect(isR8D2400(hit)).toBe(true)
    expect(isR8D2400('nope')).toBe(false)
  })

  it('r8d2400Line 含文字', () => {
    const key = Object.keys(R8D2400)[0]
    expect(r8d2400Line(key)).toContain(r8d2400Of(key)!.text)
  })
})
