import { describe, it, expect } from 'vitest'
import { R8D0944, r8d0944Of, r8d0944Line, r8d0944Level, isR8D0944, r8d0944Ids } from '../shared/social/npcR8d0944'

describe('NPC 小心锋', () => {
  it('每人都有小心锋记录', () => {
    for (const key of Object.keys(R8D0944)) {
      const v = r8d0944Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0944Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0944)[0]
    const v = r8d0944Of(key)!
    v.text = '污染'
    expect(r8d0944Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0944Of(bad)).toBeNull()
      expect(r8d0944Line(bad)).toBe('')
      expect(r8d0944Level(bad)).toBe(0)
      expect(isR8D0944(bad)).toBe(false)
    }
  })

  it('r8d0944Ids 与表键一致', () => {
    expect(r8d0944Ids()).toEqual(Object.keys(R8D0944))
  })

  it('r8d0944Level / isR8D0944 一致', () => {
    for (const key of Object.keys(R8D0944)) expect(r8d0944Level(key)).toBe(r8d0944Of(key)!.level)
    const hit = Object.keys(R8D0944).find((k) => r8d0944Level(k) >= 4)!
    expect(isR8D0944(hit)).toBe(true)
    expect(isR8D0944('nope')).toBe(false)
  })

  it('r8d0944Line 含文字', () => {
    const key = Object.keys(R8D0944)[0]
    expect(r8d0944Line(key)).toContain(r8d0944Of(key)!.text)
  })
})
