import { describe, it, expect } from 'vitest'
import { R8D0852, r8d0852Of, r8d0852Line, r8d0852Level, isR8D0852, r8d0852Ids } from '../shared/social/npcR8d0852'

describe('NPC 耿直胆', () => {
  it('每人都有耿直胆记录', () => {
    for (const key of Object.keys(R8D0852)) {
      const v = r8d0852Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0852Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0852)[0]
    const v = r8d0852Of(key)!
    v.text = '污染'
    expect(r8d0852Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0852Of(bad)).toBeNull()
      expect(r8d0852Line(bad)).toBe('')
      expect(r8d0852Level(bad)).toBe(0)
      expect(isR8D0852(bad)).toBe(false)
    }
  })

  it('r8d0852Ids 与表键一致', () => {
    expect(r8d0852Ids()).toEqual(Object.keys(R8D0852))
  })

  it('r8d0852Level / isR8D0852 一致', () => {
    for (const key of Object.keys(R8D0852)) expect(r8d0852Level(key)).toBe(r8d0852Of(key)!.level)
    const hit = Object.keys(R8D0852).find((k) => r8d0852Level(k) >= 2)!
    expect(isR8D0852(hit)).toBe(true)
    expect(isR8D0852('nope')).toBe(false)
  })

  it('r8d0852Line 含文字', () => {
    const key = Object.keys(R8D0852)[0]
    expect(r8d0852Line(key)).toContain(r8d0852Of(key)!.text)
  })
})
