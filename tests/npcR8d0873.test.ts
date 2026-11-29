import { describe, it, expect } from 'vitest'
import { R8D0873, r8d0873Of, r8d0873Line, r8d0873Level, isR8D0873, r8d0873Ids } from '../shared/social/npcR8d0873'

describe('NPC 豪迈胆', () => {
  it('每人都有豪迈胆记录', () => {
    for (const key of Object.keys(R8D0873)) {
      const v = r8d0873Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0873Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0873)[0]
    const v = r8d0873Of(key)!
    v.text = '污染'
    expect(r8d0873Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0873Of(bad)).toBeNull()
      expect(r8d0873Line(bad)).toBe('')
      expect(r8d0873Level(bad)).toBe(0)
      expect(isR8D0873(bad)).toBe(false)
    }
  })

  it('r8d0873Ids 与表键一致', () => {
    expect(r8d0873Ids()).toEqual(Object.keys(R8D0873))
  })

  it('r8d0873Level / isR8D0873 一致', () => {
    for (const key of Object.keys(R8D0873)) expect(r8d0873Level(key)).toBe(r8d0873Of(key)!.level)
    const hit = Object.keys(R8D0873).find((k) => r8d0873Level(k) >= 3)!
    expect(isR8D0873(hit)).toBe(true)
    expect(isR8D0873('nope')).toBe(false)
  })

  it('r8d0873Line 含文字', () => {
    const key = Object.keys(R8D0873)[0]
    expect(r8d0873Line(key)).toContain(r8d0873Of(key)!.text)
  })
})
