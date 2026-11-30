import { describe, it, expect } from 'vitest'
import { R8D1355, r8d1355Of, r8d1355Line, r8d1355Level, isR8D1355, r8d1355Ids } from '../shared/social/npcR8d1355'

describe('NPC 侠义念', () => {
  it('每人都有侠义念记录', () => {
    for (const key of Object.keys(R8D1355)) {
      const v = r8d1355Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1355Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1355)[0]
    const v = r8d1355Of(key)!
    v.text = '污染'
    expect(r8d1355Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1355Of(bad)).toBeNull()
      expect(r8d1355Line(bad)).toBe('')
      expect(r8d1355Level(bad)).toBe(0)
      expect(isR8D1355(bad)).toBe(false)
    }
  })

  it('r8d1355Ids 与表键一致', () => {
    expect(r8d1355Ids()).toEqual(Object.keys(R8D1355))
  })

  it('r8d1355Level / isR8D1355 一致', () => {
    for (const key of Object.keys(R8D1355)) expect(r8d1355Level(key)).toBe(r8d1355Of(key)!.level)
    const hit = Object.keys(R8D1355).find((k) => r8d1355Level(k) >= 5)!
    expect(isR8D1355(hit)).toBe(true)
    expect(isR8D1355('nope')).toBe(false)
  })

  it('r8d1355Line 含文字', () => {
    const key = Object.keys(R8D1355)[0]
    expect(r8d1355Line(key)).toContain(r8d1355Of(key)!.text)
  })
})
