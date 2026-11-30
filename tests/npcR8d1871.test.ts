import { describe, it, expect } from 'vitest'
import { R8D1871, r8d1871Of, r8d1871Line, r8d1871Level, isR8D1871, r8d1871Ids } from '../shared/social/npcR8d1871'

describe('NPC 大胆格', () => {
  it('每人都有大胆格记录', () => {
    for (const key of Object.keys(R8D1871)) {
      const v = r8d1871Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1871Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1871)[0]
    const v = r8d1871Of(key)!
    v.text = '污染'
    expect(r8d1871Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1871Of(bad)).toBeNull()
      expect(r8d1871Line(bad)).toBe('')
      expect(r8d1871Level(bad)).toBe(0)
      expect(isR8D1871(bad)).toBe(false)
    }
  })

  it('r8d1871Ids 与表键一致', () => {
    expect(r8d1871Ids()).toEqual(Object.keys(R8D1871))
  })

  it('r8d1871Level / isR8D1871 一致', () => {
    for (const key of Object.keys(R8D1871)) expect(r8d1871Level(key)).toBe(r8d1871Of(key)!.level)
    const hit = Object.keys(R8D1871).find((k) => r8d1871Level(k) >= 1)!
    expect(isR8D1871(hit)).toBe(true)
    expect(isR8D1871('nope')).toBe(false)
  })

  it('r8d1871Line 含文字', () => {
    const key = Object.keys(R8D1871)[0]
    expect(r8d1871Line(key)).toContain(r8d1871Of(key)!.text)
  })
})
