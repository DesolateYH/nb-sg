import { describe, it, expect } from 'vitest'
import { R8D0757, r8d0757Of, r8d0757Line, r8d0757Level, isR8D0757, r8d0757Ids } from '../shared/social/npcR8d0757'

describe('NPC 慈悲骨', () => {
  it('每人都有慈悲骨记录', () => {
    for (const key of Object.keys(R8D0757)) {
      const v = r8d0757Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0757Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0757)[0]
    const v = r8d0757Of(key)!
    v.text = '污染'
    expect(r8d0757Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0757Of(bad)).toBeNull()
      expect(r8d0757Line(bad)).toBe('')
      expect(r8d0757Level(bad)).toBe(0)
      expect(isR8D0757(bad)).toBe(false)
    }
  })

  it('r8d0757Ids 与表键一致', () => {
    expect(r8d0757Ids()).toEqual(Object.keys(R8D0757))
  })

  it('r8d0757Level / isR8D0757 一致', () => {
    for (const key of Object.keys(R8D0757)) expect(r8d0757Level(key)).toBe(r8d0757Of(key)!.level)
    const hit = Object.keys(R8D0757).find((k) => r8d0757Level(k) >= 2)!
    expect(isR8D0757(hit)).toBe(true)
    expect(isR8D0757('nope')).toBe(false)
  })

  it('r8d0757Line 含文字', () => {
    const key = Object.keys(R8D0757)[0]
    expect(r8d0757Line(key)).toContain(r8d0757Of(key)!.text)
  })
})
