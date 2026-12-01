import { describe, it, expect } from 'vitest'
import { R8D2331, r8d2331Of, r8d2331Line, r8d2331Level, isR8D2331, r8d2331Ids } from '../shared/social/npcR8d2331'

describe('NPC 热忱魂', () => {
  it('每人都有热忱魂记录', () => {
    for (const key of Object.keys(R8D2331)) {
      const v = r8d2331Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2331Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2331)[0]
    const v = r8d2331Of(key)!
    v.text = '污染'
    expect(r8d2331Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2331Of(bad)).toBeNull()
      expect(r8d2331Line(bad)).toBe('')
      expect(r8d2331Level(bad)).toBe(0)
      expect(isR8D2331(bad)).toBe(false)
    }
  })

  it('r8d2331Ids 与表键一致', () => {
    expect(r8d2331Ids()).toEqual(Object.keys(R8D2331))
  })

  it('r8d2331Level / isR8D2331 一致', () => {
    for (const key of Object.keys(R8D2331)) expect(r8d2331Level(key)).toBe(r8d2331Of(key)!.level)
    const hit = Object.keys(R8D2331).find((k) => r8d2331Level(k) >= 1)!
    expect(isR8D2331(hit)).toBe(true)
    expect(isR8D2331('nope')).toBe(false)
  })

  it('r8d2331Line 含文字', () => {
    const key = Object.keys(R8D2331)[0]
    expect(r8d2331Line(key)).toContain(r8d2331Of(key)!.text)
  })
})
