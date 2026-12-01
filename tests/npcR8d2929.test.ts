import { describe, it, expect } from 'vitest'
import { R8D2929, r8d2929Of, r8d2929Line, r8d2929Level, isR8D2929, r8d2929Ids } from '../shared/social/npcR8d2929'

describe('NPC 忠厚穆', () => {
  it('每人都有忠厚穆记录', () => {
    for (const key of Object.keys(R8D2929)) {
      const v = r8d2929Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2929Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2929)[0]
    const v = r8d2929Of(key)!
    v.text = '污染'
    expect(r8d2929Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2929Of(bad)).toBeNull()
      expect(r8d2929Line(bad)).toBe('')
      expect(r8d2929Level(bad)).toBe(0)
      expect(isR8D2929(bad)).toBe(false)
    }
  })

  it('r8d2929Ids 与表键一致', () => {
    expect(r8d2929Ids()).toEqual(Object.keys(R8D2929))
  })

  it('r8d2929Level / isR8D2929 一致', () => {
    for (const key of Object.keys(R8D2929)) expect(r8d2929Level(key)).toBe(r8d2929Of(key)!.level)
    const hit = Object.keys(R8D2929).find((k) => r8d2929Level(k) >= 4)!
    expect(isR8D2929(hit)).toBe(true)
    expect(isR8D2929('nope')).toBe(false)
  })

  it('r8d2929Line 含文字', () => {
    const key = Object.keys(R8D2929)[0]
    expect(r8d2929Line(key)).toContain(r8d2929Of(key)!.text)
  })
})
