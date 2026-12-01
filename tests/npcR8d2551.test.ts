import { describe, it, expect } from 'vitest'
import { R8D2551, r8d2551Of, r8d2551Line, r8d2551Level, isR8D2551, r8d2551Ids } from '../shared/social/npcR8d2551'

describe('NPC 正直锐', () => {
  it('每人都有正直锐记录', () => {
    for (const key of Object.keys(R8D2551)) {
      const v = r8d2551Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2551Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2551)[0]
    const v = r8d2551Of(key)!
    v.text = '污染'
    expect(r8d2551Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2551Of(bad)).toBeNull()
      expect(r8d2551Line(bad)).toBe('')
      expect(r8d2551Level(bad)).toBe(0)
      expect(isR8D2551(bad)).toBe(false)
    }
  })

  it('r8d2551Ids 与表键一致', () => {
    expect(r8d2551Ids()).toEqual(Object.keys(R8D2551))
  })

  it('r8d2551Level / isR8D2551 一致', () => {
    for (const key of Object.keys(R8D2551)) expect(r8d2551Level(key)).toBe(r8d2551Of(key)!.level)
    const hit = Object.keys(R8D2551).find((k) => r8d2551Level(k) >= 1)!
    expect(isR8D2551(hit)).toBe(true)
    expect(isR8D2551('nope')).toBe(false)
  })

  it('r8d2551Line 含文字', () => {
    const key = Object.keys(R8D2551)[0]
    expect(r8d2551Line(key)).toContain(r8d2551Of(key)!.text)
  })
})
