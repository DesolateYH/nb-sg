import { describe, it, expect } from 'vitest'
import { R8D1059, r8d1059Of, r8d1059Line, r8d1059Level, isR8D1059, r8d1059Ids } from '../shared/social/npcR8d1059'

describe('NPC 纯真志', () => {
  it('每人都有纯真志记录', () => {
    for (const key of Object.keys(R8D1059)) {
      const v = r8d1059Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1059Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1059)[0]
    const v = r8d1059Of(key)!
    v.text = '污染'
    expect(r8d1059Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1059Of(bad)).toBeNull()
      expect(r8d1059Line(bad)).toBe('')
      expect(r8d1059Level(bad)).toBe(0)
      expect(isR8D1059(bad)).toBe(false)
    }
  })

  it('r8d1059Ids 与表键一致', () => {
    expect(r8d1059Ids()).toEqual(Object.keys(R8D1059))
  })

  it('r8d1059Level / isR8D1059 一致', () => {
    for (const key of Object.keys(R8D1059)) expect(r8d1059Level(key)).toBe(r8d1059Of(key)!.level)
    const hit = Object.keys(R8D1059).find((k) => r8d1059Level(k) >= 4)!
    expect(isR8D1059(hit)).toBe(true)
    expect(isR8D1059('nope')).toBe(false)
  })

  it('r8d1059Line 含文字', () => {
    const key = Object.keys(R8D1059)[0]
    expect(r8d1059Line(key)).toContain(r8d1059Of(key)!.text)
  })
})
