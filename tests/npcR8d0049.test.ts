import { describe, it, expect } from 'vitest'
import { R8D0049, r8d0049Of, r8d0049Line, r8d0049Level, isR8D0049, r8d0049Ids } from '../shared/social/npcR8d0049'

describe('NPC 圆滑度', () => {
  it('每人都有圆滑度记录', () => {
    for (const key of Object.keys(R8D0049)) {
      const v = r8d0049Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0049Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0049)[0]
    const v = r8d0049Of(key)!
    v.text = '污染'
    expect(r8d0049Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0049Of(bad)).toBeNull()
      expect(r8d0049Line(bad)).toBe('')
      expect(r8d0049Level(bad)).toBe(0)
      expect(isR8D0049(bad)).toBe(false)
    }
  })

  it('r8d0049Ids 与表键一致', () => {
    expect(r8d0049Ids()).toEqual(Object.keys(R8D0049))
  })

  it('r8d0049Level / isR8D0049 一致', () => {
    for (const key of Object.keys(R8D0049)) expect(r8d0049Level(key)).toBe(r8d0049Of(key)!.level)
    const hit = Object.keys(R8D0049).find((k) => r8d0049Level(k) >= 4)!
    expect(isR8D0049(hit)).toBe(true)
    expect(isR8D0049('nope')).toBe(false)
  })

  it('r8d0049Line 含文字', () => {
    const key = Object.keys(R8D0049)[0]
    expect(r8d0049Line(key)).toContain(r8d0049Of(key)!.text)
  })
})
