import { describe, it, expect } from 'vitest'
import { R8D0799, r8d0799Of, r8d0799Line, r8d0799Level, isR8D0799, r8d0799Ids } from '../shared/social/npcR8d0799'

describe('NPC 机智骨', () => {
  it('每人都有机智骨记录', () => {
    for (const key of Object.keys(R8D0799)) {
      const v = r8d0799Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0799Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0799)[0]
    const v = r8d0799Of(key)!
    v.text = '污染'
    expect(r8d0799Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0799Of(bad)).toBeNull()
      expect(r8d0799Line(bad)).toBe('')
      expect(r8d0799Level(bad)).toBe(0)
      expect(isR8D0799(bad)).toBe(false)
    }
  })

  it('r8d0799Ids 与表键一致', () => {
    expect(r8d0799Ids()).toEqual(Object.keys(R8D0799))
  })

  it('r8d0799Level / isR8D0799 一致', () => {
    for (const key of Object.keys(R8D0799)) expect(r8d0799Level(key)).toBe(r8d0799Of(key)!.level)
    const hit = Object.keys(R8D0799).find((k) => r8d0799Level(k) >= 4)!
    expect(isR8D0799(hit)).toBe(true)
    expect(isR8D0799('nope')).toBe(false)
  })

  it('r8d0799Line 含文字', () => {
    const key = Object.keys(R8D0799)[0]
    expect(r8d0799Line(key)).toContain(r8d0799Of(key)!.text)
  })
})
