import { describe, it, expect } from 'vitest'
import { R8D0463, r8d0463Of, r8d0463Line, r8d0463Level, isR8D0463, r8d0463Ids } from '../shared/social/npcR8d0463'

describe('NPC 风趣气', () => {
  it('每人都有风趣气记录', () => {
    for (const key of Object.keys(R8D0463)) {
      const v = r8d0463Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0463Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0463)[0]
    const v = r8d0463Of(key)!
    v.text = '污染'
    expect(r8d0463Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0463Of(bad)).toBeNull()
      expect(r8d0463Line(bad)).toBe('')
      expect(r8d0463Level(bad)).toBe(0)
      expect(isR8D0463(bad)).toBe(false)
    }
  })

  it('r8d0463Ids 与表键一致', () => {
    expect(r8d0463Ids()).toEqual(Object.keys(R8D0463))
  })

  it('r8d0463Level / isR8D0463 一致', () => {
    for (const key of Object.keys(R8D0463)) expect(r8d0463Level(key)).toBe(r8d0463Of(key)!.level)
    const hit = Object.keys(R8D0463).find((k) => r8d0463Level(k) >= 3)!
    expect(isR8D0463(hit)).toBe(true)
    expect(isR8D0463('nope')).toBe(false)
  })

  it('r8d0463Line 含文字', () => {
    const key = Object.keys(R8D0463)[0]
    expect(r8d0463Line(key)).toContain(r8d0463Of(key)!.text)
  })
})
