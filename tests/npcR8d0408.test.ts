import { describe, it, expect } from 'vitest'
import { R8D0408, r8d0408Of, r8d0408Line, r8d0408Level, isR8D0408, r8d0408Ids } from '../shared/social/npcR8d0408'

describe('NPC 沉稳气', () => {
  it('每人都有沉稳气记录', () => {
    for (const key of Object.keys(R8D0408)) {
      const v = r8d0408Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0408Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0408)[0]
    const v = r8d0408Of(key)!
    v.text = '污染'
    expect(r8d0408Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0408Of(bad)).toBeNull()
      expect(r8d0408Line(bad)).toBe('')
      expect(r8d0408Level(bad)).toBe(0)
      expect(isR8D0408(bad)).toBe(false)
    }
  })

  it('r8d0408Ids 与表键一致', () => {
    expect(r8d0408Ids()).toEqual(Object.keys(R8D0408))
  })

  it('r8d0408Level / isR8D0408 一致', () => {
    for (const key of Object.keys(R8D0408)) expect(r8d0408Level(key)).toBe(r8d0408Of(key)!.level)
    const hit = Object.keys(R8D0408).find((k) => r8d0408Level(k) >= 3)!
    expect(isR8D0408(hit)).toBe(true)
    expect(isR8D0408('nope')).toBe(false)
  })

  it('r8d0408Line 含文字', () => {
    const key = Object.keys(R8D0408)[0]
    expect(r8d0408Line(key)).toContain(r8d0408Of(key)!.text)
  })
})
