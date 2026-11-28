import { describe, it, expect } from 'vitest'
import { R8D0206, r8d0206Of, r8d0206Line, r8d0206Level, isR8D0206, r8d0206Ids } from '../shared/social/npcR8d0206'

describe('NPC 果敢性', () => {
  it('每人都有果敢性记录', () => {
    for (const key of Object.keys(R8D0206)) {
      const v = r8d0206Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0206Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0206)[0]
    const v = r8d0206Of(key)!
    v.text = '污染'
    expect(r8d0206Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0206Of(bad)).toBeNull()
      expect(r8d0206Line(bad)).toBe('')
      expect(r8d0206Level(bad)).toBe(0)
      expect(isR8D0206(bad)).toBe(false)
    }
  })

  it('r8d0206Ids 与表键一致', () => {
    expect(r8d0206Ids()).toEqual(Object.keys(R8D0206))
  })

  it('r8d0206Level / isR8D0206 一致', () => {
    for (const key of Object.keys(R8D0206)) expect(r8d0206Level(key)).toBe(r8d0206Of(key)!.level)
    const hit = Object.keys(R8D0206).find((k) => r8d0206Level(k) >= 1)!
    expect(isR8D0206(hit)).toBe(true)
    expect(isR8D0206('nope')).toBe(false)
  })

  it('r8d0206Line 含文字', () => {
    const key = Object.keys(R8D0206)[0]
    expect(r8d0206Line(key)).toContain(r8d0206Of(key)!.text)
  })
})
