import { describe, it, expect } from 'vitest'
import { R8D2944, r8d2944Of, r8d2944Line, r8d2944Level, isR8D2944, r8d2944Ids } from '../shared/social/npcR8d2944'

describe('NPC 小心穆', () => {
  it('每人都有小心穆记录', () => {
    for (const key of Object.keys(R8D2944)) {
      const v = r8d2944Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2944Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2944)[0]
    const v = r8d2944Of(key)!
    v.text = '污染'
    expect(r8d2944Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2944Of(bad)).toBeNull()
      expect(r8d2944Line(bad)).toBe('')
      expect(r8d2944Level(bad)).toBe(0)
      expect(isR8D2944(bad)).toBe(false)
    }
  })

  it('r8d2944Ids 与表键一致', () => {
    expect(r8d2944Ids()).toEqual(Object.keys(R8D2944))
  })

  it('r8d2944Level / isR8D2944 一致', () => {
    for (const key of Object.keys(R8D2944)) expect(r8d2944Level(key)).toBe(r8d2944Of(key)!.level)
    const hit = Object.keys(R8D2944).find((k) => r8d2944Level(k) >= 4)!
    expect(isR8D2944(hit)).toBe(true)
    expect(isR8D2944('nope')).toBe(false)
  })

  it('r8d2944Line 含文字', () => {
    const key = Object.keys(R8D2944)[0]
    expect(r8d2944Line(key)).toContain(r8d2944Of(key)!.text)
  })
})
