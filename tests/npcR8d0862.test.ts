import { describe, it, expect } from 'vitest'
import { R8D0862, r8d0862Of, r8d0862Line, r8d0862Level, isR8D0862, r8d0862Ids } from '../shared/social/npcR8d0862'

describe('NPC 诙谐胆', () => {
  it('每人都有诙谐胆记录', () => {
    for (const key of Object.keys(R8D0862)) {
      const v = r8d0862Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0862Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0862)[0]
    const v = r8d0862Of(key)!
    v.text = '污染'
    expect(r8d0862Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0862Of(bad)).toBeNull()
      expect(r8d0862Line(bad)).toBe('')
      expect(r8d0862Level(bad)).toBe(0)
      expect(isR8D0862(bad)).toBe(false)
    }
  })

  it('r8d0862Ids 与表键一致', () => {
    expect(r8d0862Ids()).toEqual(Object.keys(R8D0862))
  })

  it('r8d0862Level / isR8D0862 一致', () => {
    for (const key of Object.keys(R8D0862)) expect(r8d0862Level(key)).toBe(r8d0862Of(key)!.level)
    const hit = Object.keys(R8D0862).find((k) => r8d0862Level(k) >= 2)!
    expect(isR8D0862(hit)).toBe(true)
    expect(isR8D0862('nope')).toBe(false)
  })

  it('r8d0862Line 含文字', () => {
    const key = Object.keys(R8D0862)[0]
    expect(r8d0862Line(key)).toContain(r8d0862Of(key)!.text)
  })
})
