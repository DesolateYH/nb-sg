import { describe, it, expect } from 'vitest'
import { R8D0744, r8d0744Of, r8d0744Line, r8d0744Level, isR8D0744, r8d0744Ids } from '../shared/social/npcR8d0744'

describe('NPC 小心骨', () => {
  it('每人都有小心骨记录', () => {
    for (const key of Object.keys(R8D0744)) {
      const v = r8d0744Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0744Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0744)[0]
    const v = r8d0744Of(key)!
    v.text = '污染'
    expect(r8d0744Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0744Of(bad)).toBeNull()
      expect(r8d0744Line(bad)).toBe('')
      expect(r8d0744Level(bad)).toBe(0)
      expect(isR8D0744(bad)).toBe(false)
    }
  })

  it('r8d0744Ids 与表键一致', () => {
    expect(r8d0744Ids()).toEqual(Object.keys(R8D0744))
  })

  it('r8d0744Level / isR8D0744 一致', () => {
    for (const key of Object.keys(R8D0744)) expect(r8d0744Level(key)).toBe(r8d0744Of(key)!.level)
    const hit = Object.keys(R8D0744).find((k) => r8d0744Level(k) >= 4)!
    expect(isR8D0744(hit)).toBe(true)
    expect(isR8D0744('nope')).toBe(false)
  })

  it('r8d0744Line 含文字', () => {
    const key = Object.keys(R8D0744)[0]
    expect(r8d0744Line(key)).toContain(r8d0744Of(key)!.text)
  })
})
