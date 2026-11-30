import { describe, it, expect } from 'vitest'
import { R8D1621, r8d1621Of, r8d1621Line, r8d1621Level, isR8D1621, r8d1621Ids } from '../shared/social/npcR8d1621'

describe('NPC 认真识', () => {
  it('每人都有认真识记录', () => {
    for (const key of Object.keys(R8D1621)) {
      const v = r8d1621Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1621Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1621)[0]
    const v = r8d1621Of(key)!
    v.text = '污染'
    expect(r8d1621Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1621Of(bad)).toBeNull()
      expect(r8d1621Line(bad)).toBe('')
      expect(r8d1621Level(bad)).toBe(0)
      expect(isR8D1621(bad)).toBe(false)
    }
  })

  it('r8d1621Ids 与表键一致', () => {
    expect(r8d1621Ids()).toEqual(Object.keys(R8D1621))
  })

  it('r8d1621Level / isR8D1621 一致', () => {
    for (const key of Object.keys(R8D1621)) expect(r8d1621Level(key)).toBe(r8d1621Of(key)!.level)
    const hit = Object.keys(R8D1621).find((k) => r8d1621Level(k) >= 1)!
    expect(isR8D1621(hit)).toBe(true)
    expect(isR8D1621('nope')).toBe(false)
  })

  it('r8d1621Line 含文字', () => {
    const key = Object.keys(R8D1621)[0]
    expect(r8d1621Line(key)).toContain(r8d1621Of(key)!.text)
  })
})
