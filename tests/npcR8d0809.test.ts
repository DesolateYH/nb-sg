import { describe, it, expect } from 'vitest'
import { R8D0809, r8d0809Of, r8d0809Line, r8d0809Level, isR8D0809, r8d0809Ids } from '../shared/social/npcR8d0809'

describe('NPC 沉着胆', () => {
  it('每人都有沉着胆记录', () => {
    for (const key of Object.keys(R8D0809)) {
      const v = r8d0809Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0809Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0809)[0]
    const v = r8d0809Of(key)!
    v.text = '污染'
    expect(r8d0809Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0809Of(bad)).toBeNull()
      expect(r8d0809Line(bad)).toBe('')
      expect(r8d0809Level(bad)).toBe(0)
      expect(isR8D0809(bad)).toBe(false)
    }
  })

  it('r8d0809Ids 与表键一致', () => {
    expect(r8d0809Ids()).toEqual(Object.keys(R8D0809))
  })

  it('r8d0809Level / isR8D0809 一致', () => {
    for (const key of Object.keys(R8D0809)) expect(r8d0809Level(key)).toBe(r8d0809Of(key)!.level)
    const hit = Object.keys(R8D0809).find((k) => r8d0809Level(k) >= 4)!
    expect(isR8D0809(hit)).toBe(true)
    expect(isR8D0809('nope')).toBe(false)
  })

  it('r8d0809Line 含文字', () => {
    const key = Object.keys(R8D0809)[0]
    expect(r8d0809Line(key)).toContain(r8d0809Of(key)!.text)
  })
})
