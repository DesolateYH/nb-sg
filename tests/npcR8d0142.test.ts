import { describe, it, expect } from 'vitest'
import { R8D0142, r8d0142Of, r8d0142Line, r8d0142Level, isR8D0142, r8d0142Ids } from '../shared/social/npcR8d0142'

describe('NPC 虚心感', () => {
  it('每人都有虚心感记录', () => {
    for (const key of Object.keys(R8D0142)) {
      const v = r8d0142Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0142Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0142)[0]
    const v = r8d0142Of(key)!
    v.text = '污染'
    expect(r8d0142Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0142Of(bad)).toBeNull()
      expect(r8d0142Line(bad)).toBe('')
      expect(r8d0142Level(bad)).toBe(0)
      expect(isR8D0142(bad)).toBe(false)
    }
  })

  it('r8d0142Ids 与表键一致', () => {
    expect(r8d0142Ids()).toEqual(Object.keys(R8D0142))
  })

  it('r8d0142Level / isR8D0142 一致', () => {
    for (const key of Object.keys(R8D0142)) expect(r8d0142Level(key)).toBe(r8d0142Of(key)!.level)
    const hit = Object.keys(R8D0142).find((k) => r8d0142Level(k) >= 2)!
    expect(isR8D0142(hit)).toBe(true)
    expect(isR8D0142('nope')).toBe(false)
  })

  it('r8d0142Line 含文字', () => {
    const key = Object.keys(R8D0142)[0]
    expect(r8d0142Line(key)).toContain(r8d0142Of(key)!.text)
  })
})
