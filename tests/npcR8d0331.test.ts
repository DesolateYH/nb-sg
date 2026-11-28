import { describe, it, expect } from 'vitest'
import { R8D0331, r8d0331Of, r8d0331Line, r8d0331Level, isR8D0331, r8d0331Ids } from '../shared/social/npcR8d0331'

describe('NPC 热忱心', () => {
  it('每人都有热忱心记录', () => {
    for (const key of Object.keys(R8D0331)) {
      const v = r8d0331Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0331Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0331)[0]
    const v = r8d0331Of(key)!
    v.text = '污染'
    expect(r8d0331Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0331Of(bad)).toBeNull()
      expect(r8d0331Line(bad)).toBe('')
      expect(r8d0331Level(bad)).toBe(0)
      expect(isR8D0331(bad)).toBe(false)
    }
  })

  it('r8d0331Ids 与表键一致', () => {
    expect(r8d0331Ids()).toEqual(Object.keys(R8D0331))
  })

  it('r8d0331Level / isR8D0331 一致', () => {
    for (const key of Object.keys(R8D0331)) expect(r8d0331Level(key)).toBe(r8d0331Of(key)!.level)
    const hit = Object.keys(R8D0331).find((k) => r8d0331Level(k) >= 1)!
    expect(isR8D0331(hit)).toBe(true)
    expect(isR8D0331('nope')).toBe(false)
  })

  it('r8d0331Line 含文字', () => {
    const key = Object.keys(R8D0331)[0]
    expect(r8d0331Line(key)).toContain(r8d0331Of(key)!.text)
  })
})
