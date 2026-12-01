import { describe, it, expect } from 'vitest'
import { R8D2809, r8d2809Of, r8d2809Line, r8d2809Level, isR8D2809, r8d2809Ids } from '../shared/social/npcR8d2809'

describe('NPC 沉着肃', () => {
  it('每人都有沉着肃记录', () => {
    for (const key of Object.keys(R8D2809)) {
      const v = r8d2809Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2809Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2809)[0]
    const v = r8d2809Of(key)!
    v.text = '污染'
    expect(r8d2809Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2809Of(bad)).toBeNull()
      expect(r8d2809Line(bad)).toBe('')
      expect(r8d2809Level(bad)).toBe(0)
      expect(isR8D2809(bad)).toBe(false)
    }
  })

  it('r8d2809Ids 与表键一致', () => {
    expect(r8d2809Ids()).toEqual(Object.keys(R8D2809))
  })

  it('r8d2809Level / isR8D2809 一致', () => {
    for (const key of Object.keys(R8D2809)) expect(r8d2809Level(key)).toBe(r8d2809Of(key)!.level)
    const hit = Object.keys(R8D2809).find((k) => r8d2809Level(k) >= 4)!
    expect(isR8D2809(hit)).toBe(true)
    expect(isR8D2809('nope')).toBe(false)
  })

  it('r8d2809Line 含文字', () => {
    const key = Object.keys(R8D2809)[0]
    expect(r8d2809Line(key)).toContain(r8d2809Of(key)!.text)
  })
})
