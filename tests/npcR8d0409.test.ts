import { describe, it, expect } from 'vitest'
import { R8D0409, r8d0409Of, r8d0409Line, r8d0409Level, isR8D0409, r8d0409Ids } from '../shared/social/npcR8d0409'

describe('NPC 沉着气', () => {
  it('每人都有沉着气记录', () => {
    for (const key of Object.keys(R8D0409)) {
      const v = r8d0409Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0409Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0409)[0]
    const v = r8d0409Of(key)!
    v.text = '污染'
    expect(r8d0409Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0409Of(bad)).toBeNull()
      expect(r8d0409Line(bad)).toBe('')
      expect(r8d0409Level(bad)).toBe(0)
      expect(isR8D0409(bad)).toBe(false)
    }
  })

  it('r8d0409Ids 与表键一致', () => {
    expect(r8d0409Ids()).toEqual(Object.keys(R8D0409))
  })

  it('r8d0409Level / isR8D0409 一致', () => {
    for (const key of Object.keys(R8D0409)) expect(r8d0409Level(key)).toBe(r8d0409Of(key)!.level)
    const hit = Object.keys(R8D0409).find((k) => r8d0409Level(k) >= 4)!
    expect(isR8D0409(hit)).toBe(true)
    expect(isR8D0409('nope')).toBe(false)
  })

  it('r8d0409Line 含文字', () => {
    const key = Object.keys(R8D0409)[0]
    expect(r8d0409Line(key)).toContain(r8d0409Of(key)!.text)
  })
})
