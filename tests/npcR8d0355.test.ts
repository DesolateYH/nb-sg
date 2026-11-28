import { describe, it, expect } from 'vitest'
import { R8D0355, r8d0355Of, r8d0355Line, r8d0355Level, isR8D0355, r8d0355Ids } from '../shared/social/npcR8d0355'

describe('NPC 侠义心', () => {
  it('每人都有侠义心记录', () => {
    for (const key of Object.keys(R8D0355)) {
      const v = r8d0355Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0355Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0355)[0]
    const v = r8d0355Of(key)!
    v.text = '污染'
    expect(r8d0355Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0355Of(bad)).toBeNull()
      expect(r8d0355Line(bad)).toBe('')
      expect(r8d0355Level(bad)).toBe(0)
      expect(isR8D0355(bad)).toBe(false)
    }
  })

  it('r8d0355Ids 与表键一致', () => {
    expect(r8d0355Ids()).toEqual(Object.keys(R8D0355))
  })

  it('r8d0355Level / isR8D0355 一致', () => {
    for (const key of Object.keys(R8D0355)) expect(r8d0355Level(key)).toBe(r8d0355Of(key)!.level)
    const hit = Object.keys(R8D0355).find((k) => r8d0355Level(k) >= 5)!
    expect(isR8D0355(hit)).toBe(true)
    expect(isR8D0355('nope')).toBe(false)
  })

  it('r8d0355Line 含文字', () => {
    const key = Object.keys(R8D0355)[0]
    expect(r8d0355Line(key)).toContain(r8d0355Of(key)!.text)
  })
})
