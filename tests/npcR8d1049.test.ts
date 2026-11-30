import { describe, it, expect } from 'vitest'
import { R8D1049, r8d1049Of, r8d1049Line, r8d1049Level, isR8D1049, r8d1049Ids } from '../shared/social/npcR8d1049'

describe('NPC 圆滑志', () => {
  it('每人都有圆滑志记录', () => {
    for (const key of Object.keys(R8D1049)) {
      const v = r8d1049Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1049Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1049)[0]
    const v = r8d1049Of(key)!
    v.text = '污染'
    expect(r8d1049Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1049Of(bad)).toBeNull()
      expect(r8d1049Line(bad)).toBe('')
      expect(r8d1049Level(bad)).toBe(0)
      expect(isR8D1049(bad)).toBe(false)
    }
  })

  it('r8d1049Ids 与表键一致', () => {
    expect(r8d1049Ids()).toEqual(Object.keys(R8D1049))
  })

  it('r8d1049Level / isR8D1049 一致', () => {
    for (const key of Object.keys(R8D1049)) expect(r8d1049Level(key)).toBe(r8d1049Of(key)!.level)
    const hit = Object.keys(R8D1049).find((k) => r8d1049Level(k) >= 4)!
    expect(isR8D1049(hit)).toBe(true)
    expect(isR8D1049('nope')).toBe(false)
  })

  it('r8d1049Line 含文字', () => {
    const key = Object.keys(R8D1049)[0]
    expect(r8d1049Line(key)).toContain(r8d1049Of(key)!.text)
  })
})
