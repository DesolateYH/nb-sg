import { describe, it, expect } from 'vitest'
import { R8D2355, r8d2355Of, r8d2355Line, r8d2355Level, isR8D2355, r8d2355Ids } from '../shared/social/npcR8d2355'

describe('NPC 侠义魂', () => {
  it('每人都有侠义魂记录', () => {
    for (const key of Object.keys(R8D2355)) {
      const v = r8d2355Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2355Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2355)[0]
    const v = r8d2355Of(key)!
    v.text = '污染'
    expect(r8d2355Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2355Of(bad)).toBeNull()
      expect(r8d2355Line(bad)).toBe('')
      expect(r8d2355Level(bad)).toBe(0)
      expect(isR8D2355(bad)).toBe(false)
    }
  })

  it('r8d2355Ids 与表键一致', () => {
    expect(r8d2355Ids()).toEqual(Object.keys(R8D2355))
  })

  it('r8d2355Level / isR8D2355 一致', () => {
    for (const key of Object.keys(R8D2355)) expect(r8d2355Level(key)).toBe(r8d2355Of(key)!.level)
    const hit = Object.keys(R8D2355).find((k) => r8d2355Level(k) >= 5)!
    expect(isR8D2355(hit)).toBe(true)
    expect(isR8D2355('nope')).toBe(false)
  })

  it('r8d2355Line 含文字', () => {
    const key = Object.keys(R8D2355)[0]
    expect(r8d2355Line(key)).toContain(r8d2355Of(key)!.text)
  })
})
