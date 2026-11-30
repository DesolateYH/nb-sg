import { describe, it, expect } from 'vitest'
import { R8D1809, r8d1809Of, r8d1809Line, r8d1809Level, isR8D1809, r8d1809Ids } from '../shared/social/npcR8d1809'

describe('NPC 沉着格', () => {
  it('每人都有沉着格记录', () => {
    for (const key of Object.keys(R8D1809)) {
      const v = r8d1809Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1809Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1809)[0]
    const v = r8d1809Of(key)!
    v.text = '污染'
    expect(r8d1809Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1809Of(bad)).toBeNull()
      expect(r8d1809Line(bad)).toBe('')
      expect(r8d1809Level(bad)).toBe(0)
      expect(isR8D1809(bad)).toBe(false)
    }
  })

  it('r8d1809Ids 与表键一致', () => {
    expect(r8d1809Ids()).toEqual(Object.keys(R8D1809))
  })

  it('r8d1809Level / isR8D1809 一致', () => {
    for (const key of Object.keys(R8D1809)) expect(r8d1809Level(key)).toBe(r8d1809Of(key)!.level)
    const hit = Object.keys(R8D1809).find((k) => r8d1809Level(k) >= 4)!
    expect(isR8D1809(hit)).toBe(true)
    expect(isR8D1809('nope')).toBe(false)
  })

  it('r8d1809Line 含文字', () => {
    const key = Object.keys(R8D1809)[0]
    expect(r8d1809Line(key)).toContain(r8d1809Of(key)!.text)
  })
})
