import { describe, it, expect } from 'vitest'
import { R8D2979, r8d2979Of, r8d2979Line, r8d2979Level, isR8D2979, r8d2979Ids } from '../shared/social/npcR8d2979'

describe('NPC 细腻穆', () => {
  it('每人都有细腻穆记录', () => {
    for (const key of Object.keys(R8D2979)) {
      const v = r8d2979Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2979Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2979)[0]
    const v = r8d2979Of(key)!
    v.text = '污染'
    expect(r8d2979Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2979Of(bad)).toBeNull()
      expect(r8d2979Line(bad)).toBe('')
      expect(r8d2979Level(bad)).toBe(0)
      expect(isR8D2979(bad)).toBe(false)
    }
  })

  it('r8d2979Ids 与表键一致', () => {
    expect(r8d2979Ids()).toEqual(Object.keys(R8D2979))
  })

  it('r8d2979Level / isR8D2979 一致', () => {
    for (const key of Object.keys(R8D2979)) expect(r8d2979Level(key)).toBe(r8d2979Of(key)!.level)
    const hit = Object.keys(R8D2979).find((k) => r8d2979Level(k) >= 4)!
    expect(isR8D2979(hit)).toBe(true)
    expect(isR8D2979('nope')).toBe(false)
  })

  it('r8d2979Line 含文字', () => {
    const key = Object.keys(R8D2979)[0]
    expect(r8d2979Line(key)).toContain(r8d2979Of(key)!.text)
  })
})
