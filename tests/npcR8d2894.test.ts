import { describe, it, expect } from 'vitest'
import { R8D2894, r8d2894Of, r8d2894Line, r8d2894Level, isR8D2894, r8d2894Ids } from '../shared/social/npcR8d2894'

describe('NPC 慷慨肃', () => {
  it('每人都有慷慨肃记录', () => {
    for (const key of Object.keys(R8D2894)) {
      const v = r8d2894Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2894Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2894)[0]
    const v = r8d2894Of(key)!
    v.text = '污染'
    expect(r8d2894Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2894Of(bad)).toBeNull()
      expect(r8d2894Line(bad)).toBe('')
      expect(r8d2894Level(bad)).toBe(0)
      expect(isR8D2894(bad)).toBe(false)
    }
  })

  it('r8d2894Ids 与表键一致', () => {
    expect(r8d2894Ids()).toEqual(Object.keys(R8D2894))
  })

  it('r8d2894Level / isR8D2894 一致', () => {
    for (const key of Object.keys(R8D2894)) expect(r8d2894Level(key)).toBe(r8d2894Of(key)!.level)
    const hit = Object.keys(R8D2894).find((k) => r8d2894Level(k) >= 4)!
    expect(isR8D2894(hit)).toBe(true)
    expect(isR8D2894('nope')).toBe(false)
  })

  it('r8d2894Line 含文字', () => {
    const key = Object.keys(R8D2894)[0]
    expect(r8d2894Line(key)).toContain(r8d2894Of(key)!.text)
  })
})
