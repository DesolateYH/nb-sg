import { describe, it, expect } from 'vitest'
import { R8D1316, r8d1316Of, r8d1316Line, r8d1316Level, isR8D1316, r8d1316Ids } from '../shared/social/npcR8d1316'

describe('NPC 倔强念', () => {
  it('每人都有倔强念记录', () => {
    for (const key of Object.keys(R8D1316)) {
      const v = r8d1316Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1316Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1316)[0]
    const v = r8d1316Of(key)!
    v.text = '污染'
    expect(r8d1316Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1316Of(bad)).toBeNull()
      expect(r8d1316Line(bad)).toBe('')
      expect(r8d1316Level(bad)).toBe(0)
      expect(isR8D1316(bad)).toBe(false)
    }
  })

  it('r8d1316Ids 与表键一致', () => {
    expect(r8d1316Ids()).toEqual(Object.keys(R8D1316))
  })

  it('r8d1316Level / isR8D1316 一致', () => {
    for (const key of Object.keys(R8D1316)) expect(r8d1316Level(key)).toBe(r8d1316Of(key)!.level)
    const hit = Object.keys(R8D1316).find((k) => r8d1316Level(k) >= 1)!
    expect(isR8D1316(hit)).toBe(true)
    expect(isR8D1316('nope')).toBe(false)
  })

  it('r8d1316Line 含文字', () => {
    const key = Object.keys(R8D1316)[0]
    expect(r8d1316Line(key)).toContain(r8d1316Of(key)!.text)
  })
})
