import { describe, it, expect } from 'vitest'
import { R8D2621, r8d2621Of, r8d2621Line, r8d2621Level, isR8D2621, r8d2621Ids } from '../shared/social/npcR8d2621'

describe('NPC 认真韧', () => {
  it('每人都有认真韧记录', () => {
    for (const key of Object.keys(R8D2621)) {
      const v = r8d2621Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2621Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2621)[0]
    const v = r8d2621Of(key)!
    v.text = '污染'
    expect(r8d2621Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2621Of(bad)).toBeNull()
      expect(r8d2621Line(bad)).toBe('')
      expect(r8d2621Level(bad)).toBe(0)
      expect(isR8D2621(bad)).toBe(false)
    }
  })

  it('r8d2621Ids 与表键一致', () => {
    expect(r8d2621Ids()).toEqual(Object.keys(R8D2621))
  })

  it('r8d2621Level / isR8D2621 一致', () => {
    for (const key of Object.keys(R8D2621)) expect(r8d2621Level(key)).toBe(r8d2621Of(key)!.level)
    const hit = Object.keys(R8D2621).find((k) => r8d2621Level(k) >= 1)!
    expect(isR8D2621(hit)).toBe(true)
    expect(isR8D2621('nope')).toBe(false)
  })

  it('r8d2621Line 含文字', () => {
    const key = Object.keys(R8D2621)[0]
    expect(r8d2621Line(key)).toContain(r8d2621Of(key)!.text)
  })
})
