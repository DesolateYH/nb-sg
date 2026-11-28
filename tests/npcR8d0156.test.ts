import { describe, it, expect } from 'vitest'
import { R8D0156, r8d0156Of, r8d0156Line, r8d0156Level, isR8D0156, r8d0156Ids } from '../shared/social/npcR8d0156'

describe('NPC 仁厚感', () => {
  it('每人都有仁厚感记录', () => {
    for (const key of Object.keys(R8D0156)) {
      const v = r8d0156Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0156Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0156)[0]
    const v = r8d0156Of(key)!
    v.text = '污染'
    expect(r8d0156Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0156Of(bad)).toBeNull()
      expect(r8d0156Line(bad)).toBe('')
      expect(r8d0156Level(bad)).toBe(0)
      expect(isR8D0156(bad)).toBe(false)
    }
  })

  it('r8d0156Ids 与表键一致', () => {
    expect(r8d0156Ids()).toEqual(Object.keys(R8D0156))
  })

  it('r8d0156Level / isR8D0156 一致', () => {
    for (const key of Object.keys(R8D0156)) expect(r8d0156Level(key)).toBe(r8d0156Of(key)!.level)
    const hit = Object.keys(R8D0156).find((k) => r8d0156Level(k) >= 1)!
    expect(isR8D0156(hit)).toBe(true)
    expect(isR8D0156('nope')).toBe(false)
  })

  it('r8d0156Line 含文字', () => {
    const key = Object.keys(R8D0156)[0]
    expect(r8d0156Line(key)).toContain(r8d0156Of(key)!.text)
  })
})
