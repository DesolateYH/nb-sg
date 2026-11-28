import { describe, it, expect } from 'vitest'
import { R8D0232, r8d0232Of, r8d0232Line, r8d0232Level, isR8D0232, r8d0232Ids } from '../shared/social/npcR8d0232'

describe('NPC 热情性', () => {
  it('每人都有热情性记录', () => {
    for (const key of Object.keys(R8D0232)) {
      const v = r8d0232Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0232Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0232)[0]
    const v = r8d0232Of(key)!
    v.text = '污染'
    expect(r8d0232Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0232Of(bad)).toBeNull()
      expect(r8d0232Line(bad)).toBe('')
      expect(r8d0232Level(bad)).toBe(0)
      expect(isR8D0232(bad)).toBe(false)
    }
  })

  it('r8d0232Ids 与表键一致', () => {
    expect(r8d0232Ids()).toEqual(Object.keys(R8D0232))
  })

  it('r8d0232Level / isR8D0232 一致', () => {
    for (const key of Object.keys(R8D0232)) expect(r8d0232Level(key)).toBe(r8d0232Of(key)!.level)
    const hit = Object.keys(R8D0232).find((k) => r8d0232Level(k) >= 2)!
    expect(isR8D0232(hit)).toBe(true)
    expect(isR8D0232('nope')).toBe(false)
  })

  it('r8d0232Line 含文字', () => {
    const key = Object.keys(R8D0232)[0]
    expect(r8d0232Line(key)).toContain(r8d0232Of(key)!.text)
  })
})
