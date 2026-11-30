import { describe, it, expect } from 'vitest'
import { R8D1894, r8d1894Of, r8d1894Line, r8d1894Level, isR8D1894, r8d1894Ids } from '../shared/social/npcR8d1894'

describe('NPC 慷慨格', () => {
  it('每人都有慷慨格记录', () => {
    for (const key of Object.keys(R8D1894)) {
      const v = r8d1894Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1894Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1894)[0]
    const v = r8d1894Of(key)!
    v.text = '污染'
    expect(r8d1894Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1894Of(bad)).toBeNull()
      expect(r8d1894Line(bad)).toBe('')
      expect(r8d1894Level(bad)).toBe(0)
      expect(isR8D1894(bad)).toBe(false)
    }
  })

  it('r8d1894Ids 与表键一致', () => {
    expect(r8d1894Ids()).toEqual(Object.keys(R8D1894))
  })

  it('r8d1894Level / isR8D1894 一致', () => {
    for (const key of Object.keys(R8D1894)) expect(r8d1894Level(key)).toBe(r8d1894Of(key)!.level)
    const hit = Object.keys(R8D1894).find((k) => r8d1894Level(k) >= 4)!
    expect(isR8D1894(hit)).toBe(true)
    expect(isR8D1894('nope')).toBe(false)
  })

  it('r8d1894Line 含文字', () => {
    const key = Object.keys(R8D1894)[0]
    expect(r8d1894Line(key)).toContain(r8d1894Of(key)!.text)
  })
})
