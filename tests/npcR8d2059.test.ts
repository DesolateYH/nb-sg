import { describe, it, expect } from 'vitest'
import { R8D2059, r8d2059Of, r8d2059Line, r8d2059Level, isR8D2059, r8d2059Ids } from '../shared/social/npcR8d2059'

describe('NPC 纯真风', () => {
  it('每人都有纯真风记录', () => {
    for (const key of Object.keys(R8D2059)) {
      const v = r8d2059Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2059Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2059)[0]
    const v = r8d2059Of(key)!
    v.text = '污染'
    expect(r8d2059Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2059Of(bad)).toBeNull()
      expect(r8d2059Line(bad)).toBe('')
      expect(r8d2059Level(bad)).toBe(0)
      expect(isR8D2059(bad)).toBe(false)
    }
  })

  it('r8d2059Ids 与表键一致', () => {
    expect(r8d2059Ids()).toEqual(Object.keys(R8D2059))
  })

  it('r8d2059Level / isR8D2059 一致', () => {
    for (const key of Object.keys(R8D2059)) expect(r8d2059Level(key)).toBe(r8d2059Of(key)!.level)
    const hit = Object.keys(R8D2059).find((k) => r8d2059Level(k) >= 4)!
    expect(isR8D2059(hit)).toBe(true)
    expect(isR8D2059('nope')).toBe(false)
  })

  it('r8d2059Line 含文字', () => {
    const key = Object.keys(R8D2059)[0]
    expect(r8d2059Line(key)).toContain(r8d2059Of(key)!.text)
  })
})
