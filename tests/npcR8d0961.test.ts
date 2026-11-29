import { describe, it, expect } from 'vitest'
import { R8D0961, r8d0961Of, r8d0961Line, r8d0961Level, isR8D0961, r8d0961Ids } from '../shared/social/npcR8d0961'

describe('NPC 幽默锋', () => {
  it('每人都有幽默锋记录', () => {
    for (const key of Object.keys(R8D0961)) {
      const v = r8d0961Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0961Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0961)[0]
    const v = r8d0961Of(key)!
    v.text = '污染'
    expect(r8d0961Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0961Of(bad)).toBeNull()
      expect(r8d0961Line(bad)).toBe('')
      expect(r8d0961Level(bad)).toBe(0)
      expect(isR8D0961(bad)).toBe(false)
    }
  })

  it('r8d0961Ids 与表键一致', () => {
    expect(r8d0961Ids()).toEqual(Object.keys(R8D0961))
  })

  it('r8d0961Level / isR8D0961 一致', () => {
    for (const key of Object.keys(R8D0961)) expect(r8d0961Level(key)).toBe(r8d0961Of(key)!.level)
    const hit = Object.keys(R8D0961).find((k) => r8d0961Level(k) >= 1)!
    expect(isR8D0961(hit)).toBe(true)
    expect(isR8D0961('nope')).toBe(false)
  })

  it('r8d0961Line 含文字', () => {
    const key = Object.keys(R8D0961)[0]
    expect(r8d0961Line(key)).toContain(r8d0961Of(key)!.text)
  })
})
