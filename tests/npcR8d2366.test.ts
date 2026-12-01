import { describe, it, expect } from 'vitest'
import { R8D2366, r8d2366Of, r8d2366Line, r8d2366Level, isR8D2366, r8d2366Ids } from '../shared/social/npcR8d2366'

describe('NPC 自强魂', () => {
  it('每人都有自强魂记录', () => {
    for (const key of Object.keys(R8D2366)) {
      const v = r8d2366Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2366Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2366)[0]
    const v = r8d2366Of(key)!
    v.text = '污染'
    expect(r8d2366Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2366Of(bad)).toBeNull()
      expect(r8d2366Line(bad)).toBe('')
      expect(r8d2366Level(bad)).toBe(0)
      expect(isR8D2366(bad)).toBe(false)
    }
  })

  it('r8d2366Ids 与表键一致', () => {
    expect(r8d2366Ids()).toEqual(Object.keys(R8D2366))
  })

  it('r8d2366Level / isR8D2366 一致', () => {
    for (const key of Object.keys(R8D2366)) expect(r8d2366Level(key)).toBe(r8d2366Of(key)!.level)
    const hit = Object.keys(R8D2366).find((k) => r8d2366Level(k) >= 1)!
    expect(isR8D2366(hit)).toBe(true)
    expect(isR8D2366('nope')).toBe(false)
  })

  it('r8d2366Line 含文字', () => {
    const key = Object.keys(R8D2366)[0]
    expect(r8d2366Line(key)).toContain(r8d2366Of(key)!.text)
  })
})
