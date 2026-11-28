import { describe, it, expect } from 'vitest'
import { R8D0210, r8d0210Of, r8d0210Line, r8d0210Level, isR8D0210, r8d0210Ids } from '../shared/social/npcR8d0210'

describe('NPC 冷静性', () => {
  it('每人都有冷静性记录', () => {
    for (const key of Object.keys(R8D0210)) {
      const v = r8d0210Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0210Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0210)[0]
    const v = r8d0210Of(key)!
    v.text = '污染'
    expect(r8d0210Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0210Of(bad)).toBeNull()
      expect(r8d0210Line(bad)).toBe('')
      expect(r8d0210Level(bad)).toBe(0)
      expect(isR8D0210(bad)).toBe(false)
    }
  })

  it('r8d0210Ids 与表键一致', () => {
    expect(r8d0210Ids()).toEqual(Object.keys(R8D0210))
  })

  it('r8d0210Level / isR8D0210 一致', () => {
    for (const key of Object.keys(R8D0210)) expect(r8d0210Level(key)).toBe(r8d0210Of(key)!.level)
    const hit = Object.keys(R8D0210).find((k) => r8d0210Level(k) >= 5)!
    expect(isR8D0210(hit)).toBe(true)
    expect(isR8D0210('nope')).toBe(false)
  })

  it('r8d0210Line 含文字', () => {
    const key = Object.keys(R8D0210)[0]
    expect(r8d0210Line(key)).toContain(r8d0210Of(key)!.text)
  })
})
