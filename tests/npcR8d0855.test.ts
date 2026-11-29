import { describe, it, expect } from 'vitest'
import { R8D0855, r8d0855Of, r8d0855Line, r8d0855Level, isR8D0855, r8d0855Ids } from '../shared/social/npcR8d0855'

describe('NPC 侠义胆', () => {
  it('每人都有侠义胆记录', () => {
    for (const key of Object.keys(R8D0855)) {
      const v = r8d0855Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0855Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0855)[0]
    const v = r8d0855Of(key)!
    v.text = '污染'
    expect(r8d0855Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0855Of(bad)).toBeNull()
      expect(r8d0855Line(bad)).toBe('')
      expect(r8d0855Level(bad)).toBe(0)
      expect(isR8D0855(bad)).toBe(false)
    }
  })

  it('r8d0855Ids 与表键一致', () => {
    expect(r8d0855Ids()).toEqual(Object.keys(R8D0855))
  })

  it('r8d0855Level / isR8D0855 一致', () => {
    for (const key of Object.keys(R8D0855)) expect(r8d0855Level(key)).toBe(r8d0855Of(key)!.level)
    const hit = Object.keys(R8D0855).find((k) => r8d0855Level(k) >= 5)!
    expect(isR8D0855(hit)).toBe(true)
    expect(isR8D0855('nope')).toBe(false)
  })

  it('r8d0855Line 含文字', () => {
    const key = Object.keys(R8D0855)[0]
    expect(r8d0855Line(key)).toContain(r8d0855Of(key)!.text)
  })
})
