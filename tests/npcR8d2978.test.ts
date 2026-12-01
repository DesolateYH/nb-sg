import { describe, it, expect } from 'vitest'
import { R8D2978, r8d2978Of, r8d2978Line, r8d2978Level, isR8D2978, r8d2978Ids } from '../shared/social/npcR8d2978'

describe('NPC 真诚穆', () => {
  it('每人都有真诚穆记录', () => {
    for (const key of Object.keys(R8D2978)) {
      const v = r8d2978Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2978Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2978)[0]
    const v = r8d2978Of(key)!
    v.text = '污染'
    expect(r8d2978Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2978Of(bad)).toBeNull()
      expect(r8d2978Line(bad)).toBe('')
      expect(r8d2978Level(bad)).toBe(0)
      expect(isR8D2978(bad)).toBe(false)
    }
  })

  it('r8d2978Ids 与表键一致', () => {
    expect(r8d2978Ids()).toEqual(Object.keys(R8D2978))
  })

  it('r8d2978Level / isR8D2978 一致', () => {
    for (const key of Object.keys(R8D2978)) expect(r8d2978Level(key)).toBe(r8d2978Of(key)!.level)
    const hit = Object.keys(R8D2978).find((k) => r8d2978Level(k) >= 3)!
    expect(isR8D2978(hit)).toBe(true)
    expect(isR8D2978('nope')).toBe(false)
  })

  it('r8d2978Line 含文字', () => {
    const key = Object.keys(R8D2978)[0]
    expect(r8d2978Line(key)).toContain(r8d2978Of(key)!.text)
  })
})
