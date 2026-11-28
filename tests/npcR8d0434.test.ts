import { describe, it, expect } from 'vitest'
import { R8D0434, r8d0434Of, r8d0434Line, r8d0434Level, isR8D0434, r8d0434Ids } from '../shared/social/npcR8d0434'

describe('NPC 乐观气', () => {
  it('每人都有乐观气记录', () => {
    for (const key of Object.keys(R8D0434)) {
      const v = r8d0434Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0434Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0434)[0]
    const v = r8d0434Of(key)!
    v.text = '污染'
    expect(r8d0434Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0434Of(bad)).toBeNull()
      expect(r8d0434Line(bad)).toBe('')
      expect(r8d0434Level(bad)).toBe(0)
      expect(isR8D0434(bad)).toBe(false)
    }
  })

  it('r8d0434Ids 与表键一致', () => {
    expect(r8d0434Ids()).toEqual(Object.keys(R8D0434))
  })

  it('r8d0434Level / isR8D0434 一致', () => {
    for (const key of Object.keys(R8D0434)) expect(r8d0434Level(key)).toBe(r8d0434Of(key)!.level)
    const hit = Object.keys(R8D0434).find((k) => r8d0434Level(k) >= 4)!
    expect(isR8D0434(hit)).toBe(true)
    expect(isR8D0434('nope')).toBe(false)
  })

  it('r8d0434Line 含文字', () => {
    const key = Object.keys(R8D0434)[0]
    expect(r8d0434Line(key)).toContain(r8d0434Of(key)!.text)
  })
})
