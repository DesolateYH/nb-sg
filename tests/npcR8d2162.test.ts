import { describe, it, expect } from 'vitest'
import { R8D2162, r8d2162Of, r8d2162Line, r8d2162Level, isR8D2162, r8d2162Ids } from '../shared/social/npcR8d2162'

describe('NPC 诙谐姿', () => {
  it('每人都有诙谐姿记录', () => {
    for (const key of Object.keys(R8D2162)) {
      const v = r8d2162Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2162Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2162)[0]
    const v = r8d2162Of(key)!
    v.text = '污染'
    expect(r8d2162Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2162Of(bad)).toBeNull()
      expect(r8d2162Line(bad)).toBe('')
      expect(r8d2162Level(bad)).toBe(0)
      expect(isR8D2162(bad)).toBe(false)
    }
  })

  it('r8d2162Ids 与表键一致', () => {
    expect(r8d2162Ids()).toEqual(Object.keys(R8D2162))
  })

  it('r8d2162Level / isR8D2162 一致', () => {
    for (const key of Object.keys(R8D2162)) expect(r8d2162Level(key)).toBe(r8d2162Of(key)!.level)
    const hit = Object.keys(R8D2162).find((k) => r8d2162Level(k) >= 2)!
    expect(isR8D2162(hit)).toBe(true)
    expect(isR8D2162('nope')).toBe(false)
  })

  it('r8d2162Line 含文字', () => {
    const key = Object.keys(R8D2162)[0]
    expect(r8d2162Line(key)).toContain(r8d2162Of(key)!.text)
  })
})
