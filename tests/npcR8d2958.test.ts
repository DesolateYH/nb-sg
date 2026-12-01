import { describe, it, expect } from 'vitest'
import { R8D2958, r8d2958Of, r8d2958Line, r8d2958Level, isR8D2958, r8d2958Ids } from '../shared/social/npcR8d2958'

describe('NPC 善良穆', () => {
  it('每人都有善良穆记录', () => {
    for (const key of Object.keys(R8D2958)) {
      const v = r8d2958Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2958Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2958)[0]
    const v = r8d2958Of(key)!
    v.text = '污染'
    expect(r8d2958Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2958Of(bad)).toBeNull()
      expect(r8d2958Line(bad)).toBe('')
      expect(r8d2958Level(bad)).toBe(0)
      expect(isR8D2958(bad)).toBe(false)
    }
  })

  it('r8d2958Ids 与表键一致', () => {
    expect(r8d2958Ids()).toEqual(Object.keys(R8D2958))
  })

  it('r8d2958Level / isR8D2958 一致', () => {
    for (const key of Object.keys(R8D2958)) expect(r8d2958Level(key)).toBe(r8d2958Of(key)!.level)
    const hit = Object.keys(R8D2958).find((k) => r8d2958Level(k) >= 3)!
    expect(isR8D2958(hit)).toBe(true)
    expect(isR8D2958('nope')).toBe(false)
  })

  it('r8d2958Line 含文字', () => {
    const key = Object.keys(R8D2958)[0]
    expect(r8d2958Line(key)).toContain(r8d2958Of(key)!.text)
  })
})
