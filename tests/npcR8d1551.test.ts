import { describe, it, expect } from 'vitest'
import { R8D1551, r8d1551Of, r8d1551Line, r8d1551Level, isR8D1551, r8d1551Ids } from '../shared/social/npcR8d1551'

describe('NPC 正直见', () => {
  it('每人都有正直见记录', () => {
    for (const key of Object.keys(R8D1551)) {
      const v = r8d1551Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1551Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1551)[0]
    const v = r8d1551Of(key)!
    v.text = '污染'
    expect(r8d1551Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1551Of(bad)).toBeNull()
      expect(r8d1551Line(bad)).toBe('')
      expect(r8d1551Level(bad)).toBe(0)
      expect(isR8D1551(bad)).toBe(false)
    }
  })

  it('r8d1551Ids 与表键一致', () => {
    expect(r8d1551Ids()).toEqual(Object.keys(R8D1551))
  })

  it('r8d1551Level / isR8D1551 一致', () => {
    for (const key of Object.keys(R8D1551)) expect(r8d1551Level(key)).toBe(r8d1551Of(key)!.level)
    const hit = Object.keys(R8D1551).find((k) => r8d1551Level(k) >= 1)!
    expect(isR8D1551(hit)).toBe(true)
    expect(isR8D1551('nope')).toBe(false)
  })

  it('r8d1551Line 含文字', () => {
    const key = Object.keys(R8D1551)[0]
    expect(r8d1551Line(key)).toContain(r8d1551Of(key)!.text)
  })
})
