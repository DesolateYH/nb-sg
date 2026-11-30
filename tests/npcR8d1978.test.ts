import { describe, it, expect } from 'vitest'
import { R8D1978, r8d1978Of, r8d1978Line, r8d1978Level, isR8D1978, r8d1978Ids } from '../shared/social/npcR8d1978'

describe('NPC 真诚怀', () => {
  it('每人都有真诚怀记录', () => {
    for (const key of Object.keys(R8D1978)) {
      const v = r8d1978Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1978Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1978)[0]
    const v = r8d1978Of(key)!
    v.text = '污染'
    expect(r8d1978Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1978Of(bad)).toBeNull()
      expect(r8d1978Line(bad)).toBe('')
      expect(r8d1978Level(bad)).toBe(0)
      expect(isR8D1978(bad)).toBe(false)
    }
  })

  it('r8d1978Ids 与表键一致', () => {
    expect(r8d1978Ids()).toEqual(Object.keys(R8D1978))
  })

  it('r8d1978Level / isR8D1978 一致', () => {
    for (const key of Object.keys(R8D1978)) expect(r8d1978Level(key)).toBe(r8d1978Of(key)!.level)
    const hit = Object.keys(R8D1978).find((k) => r8d1978Level(k) >= 3)!
    expect(isR8D1978(hit)).toBe(true)
    expect(isR8D1978('nope')).toBe(false)
  })

  it('r8d1978Line 含文字', () => {
    const key = Object.keys(R8D1978)[0]
    expect(r8d1978Line(key)).toContain(r8d1978Of(key)!.text)
  })
})
