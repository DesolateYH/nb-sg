import { describe, it, expect } from 'vitest'
import { R8D0876, r8d0876Of, r8d0876Line, r8d0876Level, isR8D0876, r8d0876Ids } from '../shared/social/npcR8d0876'

describe('NPC 直率胆', () => {
  it('每人都有直率胆记录', () => {
    for (const key of Object.keys(R8D0876)) {
      const v = r8d0876Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0876Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0876)[0]
    const v = r8d0876Of(key)!
    v.text = '污染'
    expect(r8d0876Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0876Of(bad)).toBeNull()
      expect(r8d0876Line(bad)).toBe('')
      expect(r8d0876Level(bad)).toBe(0)
      expect(isR8D0876(bad)).toBe(false)
    }
  })

  it('r8d0876Ids 与表键一致', () => {
    expect(r8d0876Ids()).toEqual(Object.keys(R8D0876))
  })

  it('r8d0876Level / isR8D0876 一致', () => {
    for (const key of Object.keys(R8D0876)) expect(r8d0876Level(key)).toBe(r8d0876Of(key)!.level)
    const hit = Object.keys(R8D0876).find((k) => r8d0876Level(k) >= 1)!
    expect(isR8D0876(hit)).toBe(true)
    expect(isR8D0876('nope')).toBe(false)
  })

  it('r8d0876Line 含文字', () => {
    const key = Object.keys(R8D0876)[0]
    expect(r8d0876Line(key)).toContain(r8d0876Of(key)!.text)
  })
})
