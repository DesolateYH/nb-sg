import { describe, it, expect } from 'vitest'
import { R8D1873, r8d1873Of, r8d1873Line, r8d1873Level, isR8D1873, r8d1873Ids } from '../shared/social/npcR8d1873'

describe('NPC 豪迈格', () => {
  it('每人都有豪迈格记录', () => {
    for (const key of Object.keys(R8D1873)) {
      const v = r8d1873Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1873Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1873)[0]
    const v = r8d1873Of(key)!
    v.text = '污染'
    expect(r8d1873Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1873Of(bad)).toBeNull()
      expect(r8d1873Line(bad)).toBe('')
      expect(r8d1873Level(bad)).toBe(0)
      expect(isR8D1873(bad)).toBe(false)
    }
  })

  it('r8d1873Ids 与表键一致', () => {
    expect(r8d1873Ids()).toEqual(Object.keys(R8D1873))
  })

  it('r8d1873Level / isR8D1873 一致', () => {
    for (const key of Object.keys(R8D1873)) expect(r8d1873Level(key)).toBe(r8d1873Of(key)!.level)
    const hit = Object.keys(R8D1873).find((k) => r8d1873Level(k) >= 3)!
    expect(isR8D1873(hit)).toBe(true)
    expect(isR8D1873('nope')).toBe(false)
  })

  it('r8d1873Line 含文字', () => {
    const key = Object.keys(R8D1873)[0]
    expect(r8d1873Line(key)).toContain(r8d1873Of(key)!.text)
  })
})
