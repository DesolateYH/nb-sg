import { describe, it, expect } from 'vitest'
import { R8D0839, r8d0839Of, r8d0839Line, r8d0839Level, isR8D0839, r8d0839Ids } from '../shared/social/npcR8d0839'

describe('NPC 温和胆', () => {
  it('每人都有温和胆记录', () => {
    for (const key of Object.keys(R8D0839)) {
      const v = r8d0839Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0839Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0839)[0]
    const v = r8d0839Of(key)!
    v.text = '污染'
    expect(r8d0839Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0839Of(bad)).toBeNull()
      expect(r8d0839Line(bad)).toBe('')
      expect(r8d0839Level(bad)).toBe(0)
      expect(isR8D0839(bad)).toBe(false)
    }
  })

  it('r8d0839Ids 与表键一致', () => {
    expect(r8d0839Ids()).toEqual(Object.keys(R8D0839))
  })

  it('r8d0839Level / isR8D0839 一致', () => {
    for (const key of Object.keys(R8D0839)) expect(r8d0839Level(key)).toBe(r8d0839Of(key)!.level)
    const hit = Object.keys(R8D0839).find((k) => r8d0839Level(k) >= 4)!
    expect(isR8D0839(hit)).toBe(true)
    expect(isR8D0839('nope')).toBe(false)
  })

  it('r8d0839Line 含文字', () => {
    const key = Object.keys(R8D0839)[0]
    expect(r8d0839Line(key)).toContain(r8d0839Of(key)!.text)
  })
})
