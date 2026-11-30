import { describe, it, expect } from 'vitest'
import { R8D1862, r8d1862Of, r8d1862Line, r8d1862Level, isR8D1862, r8d1862Ids } from '../shared/social/npcR8d1862'

describe('NPC 诙谐格', () => {
  it('每人都有诙谐格记录', () => {
    for (const key of Object.keys(R8D1862)) {
      const v = r8d1862Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1862Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1862)[0]
    const v = r8d1862Of(key)!
    v.text = '污染'
    expect(r8d1862Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1862Of(bad)).toBeNull()
      expect(r8d1862Line(bad)).toBe('')
      expect(r8d1862Level(bad)).toBe(0)
      expect(isR8D1862(bad)).toBe(false)
    }
  })

  it('r8d1862Ids 与表键一致', () => {
    expect(r8d1862Ids()).toEqual(Object.keys(R8D1862))
  })

  it('r8d1862Level / isR8D1862 一致', () => {
    for (const key of Object.keys(R8D1862)) expect(r8d1862Level(key)).toBe(r8d1862Of(key)!.level)
    const hit = Object.keys(R8D1862).find((k) => r8d1862Level(k) >= 2)!
    expect(isR8D1862(hit)).toBe(true)
    expect(isR8D1862('nope')).toBe(false)
  })

  it('r8d1862Line 含文字', () => {
    const key = Object.keys(R8D1862)[0]
    expect(r8d1862Line(key)).toContain(r8d1862Of(key)!.text)
  })
})
