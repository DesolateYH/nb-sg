import { describe, it, expect } from 'vitest'
import { R8D0344, r8d0344Of, r8d0344Line, r8d0344Level, isR8D0344, r8d0344Ids } from '../shared/social/npcR8d0344'

describe('NPC 小心心', () => {
  it('每人都有小心心记录', () => {
    for (const key of Object.keys(R8D0344)) {
      const v = r8d0344Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0344Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0344)[0]
    const v = r8d0344Of(key)!
    v.text = '污染'
    expect(r8d0344Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0344Of(bad)).toBeNull()
      expect(r8d0344Line(bad)).toBe('')
      expect(r8d0344Level(bad)).toBe(0)
      expect(isR8D0344(bad)).toBe(false)
    }
  })

  it('r8d0344Ids 与表键一致', () => {
    expect(r8d0344Ids()).toEqual(Object.keys(R8D0344))
  })

  it('r8d0344Level / isR8D0344 一致', () => {
    for (const key of Object.keys(R8D0344)) expect(r8d0344Level(key)).toBe(r8d0344Of(key)!.level)
    const hit = Object.keys(R8D0344).find((k) => r8d0344Level(k) >= 4)!
    expect(isR8D0344(hit)).toBe(true)
    expect(isR8D0344('nope')).toBe(false)
  })

  it('r8d0344Line 含文字', () => {
    const key = Object.keys(R8D0344)[0]
    expect(r8d0344Line(key)).toContain(r8d0344Of(key)!.text)
  })
})
