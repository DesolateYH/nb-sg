import { describe, it, expect } from 'vitest'
import { R8D0894, r8d0894Of, r8d0894Line, r8d0894Level, isR8D0894, r8d0894Ids } from '../shared/social/npcR8d0894'

describe('NPC 慷慨胆', () => {
  it('每人都有慷慨胆记录', () => {
    for (const key of Object.keys(R8D0894)) {
      const v = r8d0894Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0894Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0894)[0]
    const v = r8d0894Of(key)!
    v.text = '污染'
    expect(r8d0894Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0894Of(bad)).toBeNull()
      expect(r8d0894Line(bad)).toBe('')
      expect(r8d0894Level(bad)).toBe(0)
      expect(isR8D0894(bad)).toBe(false)
    }
  })

  it('r8d0894Ids 与表键一致', () => {
    expect(r8d0894Ids()).toEqual(Object.keys(R8D0894))
  })

  it('r8d0894Level / isR8D0894 一致', () => {
    for (const key of Object.keys(R8D0894)) expect(r8d0894Level(key)).toBe(r8d0894Of(key)!.level)
    const hit = Object.keys(R8D0894).find((k) => r8d0894Level(k) >= 4)!
    expect(isR8D0894(hit)).toBe(true)
    expect(isR8D0894('nope')).toBe(false)
  })

  it('r8d0894Line 含文字', () => {
    const key = Object.keys(R8D0894)[0]
    expect(r8d0894Line(key)).toContain(r8d0894Of(key)!.text)
  })
})
