import { describe, it, expect } from 'vitest'
import { R8D0162, r8d0162Of, r8d0162Line, r8d0162Level, isR8D0162, r8d0162Ids } from '../shared/social/npcR8d0162'

describe('NPC 诙谐感', () => {
  it('每人都有诙谐感记录', () => {
    for (const key of Object.keys(R8D0162)) {
      const v = r8d0162Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0162Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0162)[0]
    const v = r8d0162Of(key)!
    v.text = '污染'
    expect(r8d0162Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0162Of(bad)).toBeNull()
      expect(r8d0162Line(bad)).toBe('')
      expect(r8d0162Level(bad)).toBe(0)
      expect(isR8D0162(bad)).toBe(false)
    }
  })

  it('r8d0162Ids 与表键一致', () => {
    expect(r8d0162Ids()).toEqual(Object.keys(R8D0162))
  })

  it('r8d0162Level / isR8D0162 一致', () => {
    for (const key of Object.keys(R8D0162)) expect(r8d0162Level(key)).toBe(r8d0162Of(key)!.level)
    const hit = Object.keys(R8D0162).find((k) => r8d0162Level(k) >= 2)!
    expect(isR8D0162(hit)).toBe(true)
    expect(isR8D0162('nope')).toBe(false)
  })

  it('r8d0162Line 含文字', () => {
    const key = Object.keys(R8D0162)[0]
    expect(r8d0162Line(key)).toContain(r8d0162Of(key)!.text)
  })
})
