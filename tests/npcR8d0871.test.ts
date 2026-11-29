import { describe, it, expect } from 'vitest'
import { R8D0871, r8d0871Of, r8d0871Line, r8d0871Level, isR8D0871, r8d0871Ids } from '../shared/social/npcR8d0871'

describe('NPC 大胆胆', () => {
  it('每人都有大胆胆记录', () => {
    for (const key of Object.keys(R8D0871)) {
      const v = r8d0871Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0871Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0871)[0]
    const v = r8d0871Of(key)!
    v.text = '污染'
    expect(r8d0871Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0871Of(bad)).toBeNull()
      expect(r8d0871Line(bad)).toBe('')
      expect(r8d0871Level(bad)).toBe(0)
      expect(isR8D0871(bad)).toBe(false)
    }
  })

  it('r8d0871Ids 与表键一致', () => {
    expect(r8d0871Ids()).toEqual(Object.keys(R8D0871))
  })

  it('r8d0871Level / isR8D0871 一致', () => {
    for (const key of Object.keys(R8D0871)) expect(r8d0871Level(key)).toBe(r8d0871Of(key)!.level)
    const hit = Object.keys(R8D0871).find((k) => r8d0871Level(k) >= 1)!
    expect(isR8D0871(hit)).toBe(true)
    expect(isR8D0871('nope')).toBe(false)
  })

  it('r8d0871Line 含文字', () => {
    const key = Object.keys(R8D0871)[0]
    expect(r8d0871Line(key)).toContain(r8d0871Of(key)!.text)
  })
})
