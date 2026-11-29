import { describe, it, expect } from 'vitest'
import { R8D0725, r8d0725Of, r8d0725Line, r8d0725Level, isR8D0725, r8d0725Ids } from '../shared/social/npcR8d0725'

describe('NPC 耐心骨', () => {
  it('每人都有耐心骨记录', () => {
    for (const key of Object.keys(R8D0725)) {
      const v = r8d0725Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0725Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0725)[0]
    const v = r8d0725Of(key)!
    v.text = '污染'
    expect(r8d0725Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0725Of(bad)).toBeNull()
      expect(r8d0725Line(bad)).toBe('')
      expect(r8d0725Level(bad)).toBe(0)
      expect(isR8D0725(bad)).toBe(false)
    }
  })

  it('r8d0725Ids 与表键一致', () => {
    expect(r8d0725Ids()).toEqual(Object.keys(R8D0725))
  })

  it('r8d0725Level / isR8D0725 一致', () => {
    for (const key of Object.keys(R8D0725)) expect(r8d0725Level(key)).toBe(r8d0725Of(key)!.level)
    const hit = Object.keys(R8D0725).find((k) => r8d0725Level(k) >= 5)!
    expect(isR8D0725(hit)).toBe(true)
    expect(isR8D0725('nope')).toBe(false)
  })

  it('r8d0725Line 含文字', () => {
    const key = Object.keys(R8D0725)[0]
    expect(r8d0725Line(key)).toContain(r8d0725Of(key)!.text)
  })
})
