import { describe, it, expect } from 'vitest'
import { R8D0059, r8d0059Of, r8d0059Line, r8d0059Level, isR8D0059, r8d0059Ids } from '../shared/social/npcR8d0059'

describe('NPC 纯真度', () => {
  it('每人都有纯真度记录', () => {
    for (const key of Object.keys(R8D0059)) {
      const v = r8d0059Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0059Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0059)[0]
    const v = r8d0059Of(key)!
    v.text = '污染'
    expect(r8d0059Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0059Of(bad)).toBeNull()
      expect(r8d0059Line(bad)).toBe('')
      expect(r8d0059Level(bad)).toBe(0)
      expect(isR8D0059(bad)).toBe(false)
    }
  })

  it('r8d0059Ids 与表键一致', () => {
    expect(r8d0059Ids()).toEqual(Object.keys(R8D0059))
  })

  it('r8d0059Level / isR8D0059 一致', () => {
    for (const key of Object.keys(R8D0059)) expect(r8d0059Level(key)).toBe(r8d0059Of(key)!.level)
    const hit = Object.keys(R8D0059).find((k) => r8d0059Level(k) >= 4)!
    expect(isR8D0059(hit)).toBe(true)
    expect(isR8D0059('nope')).toBe(false)
  })

  it('r8d0059Line 含文字', () => {
    const key = Object.keys(R8D0059)[0]
    expect(r8d0059Line(key)).toContain(r8d0059Of(key)!.text)
  })
})
