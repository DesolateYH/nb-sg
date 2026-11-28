import { describe, it, expect } from 'vitest'
import { R8D0399, r8d0399Of, r8d0399Line, r8d0399Level, isR8D0399, r8d0399Ids } from '../shared/social/npcR8d0399'

describe('NPC 机智心', () => {
  it('每人都有机智心记录', () => {
    for (const key of Object.keys(R8D0399)) {
      const v = r8d0399Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0399Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0399)[0]
    const v = r8d0399Of(key)!
    v.text = '污染'
    expect(r8d0399Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0399Of(bad)).toBeNull()
      expect(r8d0399Line(bad)).toBe('')
      expect(r8d0399Level(bad)).toBe(0)
      expect(isR8D0399(bad)).toBe(false)
    }
  })

  it('r8d0399Ids 与表键一致', () => {
    expect(r8d0399Ids()).toEqual(Object.keys(R8D0399))
  })

  it('r8d0399Level / isR8D0399 一致', () => {
    for (const key of Object.keys(R8D0399)) expect(r8d0399Level(key)).toBe(r8d0399Of(key)!.level)
    const hit = Object.keys(R8D0399).find((k) => r8d0399Level(k) >= 4)!
    expect(isR8D0399(hit)).toBe(true)
    expect(isR8D0399('nope')).toBe(false)
  })

  it('r8d0399Line 含文字', () => {
    const key = Object.keys(R8D0399)[0]
    expect(r8d0399Line(key)).toContain(r8d0399Of(key)!.text)
  })
})
