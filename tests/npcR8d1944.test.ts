import { describe, it, expect } from 'vitest'
import { R8D1944, r8d1944Of, r8d1944Line, r8d1944Level, isR8D1944, r8d1944Ids } from '../shared/social/npcR8d1944'

describe('NPC 小心怀', () => {
  it('每人都有小心怀记录', () => {
    for (const key of Object.keys(R8D1944)) {
      const v = r8d1944Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1944Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1944)[0]
    const v = r8d1944Of(key)!
    v.text = '污染'
    expect(r8d1944Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1944Of(bad)).toBeNull()
      expect(r8d1944Line(bad)).toBe('')
      expect(r8d1944Level(bad)).toBe(0)
      expect(isR8D1944(bad)).toBe(false)
    }
  })

  it('r8d1944Ids 与表键一致', () => {
    expect(r8d1944Ids()).toEqual(Object.keys(R8D1944))
  })

  it('r8d1944Level / isR8D1944 一致', () => {
    for (const key of Object.keys(R8D1944)) expect(r8d1944Level(key)).toBe(r8d1944Of(key)!.level)
    const hit = Object.keys(R8D1944).find((k) => r8d1944Level(k) >= 4)!
    expect(isR8D1944(hit)).toBe(true)
    expect(isR8D1944('nope')).toBe(false)
  })

  it('r8d1944Line 含文字', () => {
    const key = Object.keys(R8D1944)[0]
    expect(r8d1944Line(key)).toContain(r8d1944Of(key)!.text)
  })
})
