import { describe, it, expect } from 'vitest'
import { R8D1331, r8d1331Of, r8d1331Line, r8d1331Level, isR8D1331, r8d1331Ids } from '../shared/social/npcR8d1331'

describe('NPC 热忱念', () => {
  it('每人都有热忱念记录', () => {
    for (const key of Object.keys(R8D1331)) {
      const v = r8d1331Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1331Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1331)[0]
    const v = r8d1331Of(key)!
    v.text = '污染'
    expect(r8d1331Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1331Of(bad)).toBeNull()
      expect(r8d1331Line(bad)).toBe('')
      expect(r8d1331Level(bad)).toBe(0)
      expect(isR8D1331(bad)).toBe(false)
    }
  })

  it('r8d1331Ids 与表键一致', () => {
    expect(r8d1331Ids()).toEqual(Object.keys(R8D1331))
  })

  it('r8d1331Level / isR8D1331 一致', () => {
    for (const key of Object.keys(R8D1331)) expect(r8d1331Level(key)).toBe(r8d1331Of(key)!.level)
    const hit = Object.keys(R8D1331).find((k) => r8d1331Level(k) >= 1)!
    expect(isR8D1331(hit)).toBe(true)
    expect(isR8D1331('nope')).toBe(false)
  })

  it('r8d1331Line 含文字', () => {
    const key = Object.keys(R8D1331)[0]
    expect(r8d1331Line(key)).toContain(r8d1331Of(key)!.text)
  })
})
