import { describe, it, expect } from 'vitest'
import { R8D0742, r8d0742Of, r8d0742Line, r8d0742Level, isR8D0742, r8d0742Ids } from '../shared/social/npcR8d0742'

describe('NPC 虚心骨', () => {
  it('每人都有虚心骨记录', () => {
    for (const key of Object.keys(R8D0742)) {
      const v = r8d0742Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0742Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0742)[0]
    const v = r8d0742Of(key)!
    v.text = '污染'
    expect(r8d0742Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0742Of(bad)).toBeNull()
      expect(r8d0742Line(bad)).toBe('')
      expect(r8d0742Level(bad)).toBe(0)
      expect(isR8D0742(bad)).toBe(false)
    }
  })

  it('r8d0742Ids 与表键一致', () => {
    expect(r8d0742Ids()).toEqual(Object.keys(R8D0742))
  })

  it('r8d0742Level / isR8D0742 一致', () => {
    for (const key of Object.keys(R8D0742)) expect(r8d0742Level(key)).toBe(r8d0742Of(key)!.level)
    const hit = Object.keys(R8D0742).find((k) => r8d0742Level(k) >= 2)!
    expect(isR8D0742(hit)).toBe(true)
    expect(isR8D0742('nope')).toBe(false)
  })

  it('r8d0742Line 含文字', () => {
    const key = Object.keys(R8D0742)[0]
    expect(r8d0742Line(key)).toContain(r8d0742Of(key)!.text)
  })
})
