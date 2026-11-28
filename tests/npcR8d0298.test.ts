import { describe, it, expect } from 'vitest'
import { R8D0298, r8d0298Of, r8d0298Line, r8d0298Level, isR8D0298, r8d0298Ids } from '../shared/social/npcR8d0298'

describe('NPC 毅力性', () => {
  it('每人都有毅力性记录', () => {
    for (const key of Object.keys(R8D0298)) {
      const v = r8d0298Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0298Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0298)[0]
    const v = r8d0298Of(key)!
    v.text = '污染'
    expect(r8d0298Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0298Of(bad)).toBeNull()
      expect(r8d0298Line(bad)).toBe('')
      expect(r8d0298Level(bad)).toBe(0)
      expect(isR8D0298(bad)).toBe(false)
    }
  })

  it('r8d0298Ids 与表键一致', () => {
    expect(r8d0298Ids()).toEqual(Object.keys(R8D0298))
  })

  it('r8d0298Level / isR8D0298 一致', () => {
    for (const key of Object.keys(R8D0298)) expect(r8d0298Level(key)).toBe(r8d0298Of(key)!.level)
    const hit = Object.keys(R8D0298).find((k) => r8d0298Level(k) >= 3)!
    expect(isR8D0298(hit)).toBe(true)
    expect(isR8D0298('nope')).toBe(false)
  })

  it('r8d0298Line 含文字', () => {
    const key = Object.keys(R8D0298)[0]
    expect(r8d0298Line(key)).toContain(r8d0298Of(key)!.text)
  })
})
