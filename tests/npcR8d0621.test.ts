import { describe, it, expect } from 'vitest'
import { R8D0621, r8d0621Of, r8d0621Line, r8d0621Level, isR8D0621, r8d0621Ids } from '../shared/social/npcR8d0621'

describe('NPC 认真韵', () => {
  it('每人都有认真韵记录', () => {
    for (const key of Object.keys(R8D0621)) {
      const v = r8d0621Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0621Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0621)[0]
    const v = r8d0621Of(key)!
    v.text = '污染'
    expect(r8d0621Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0621Of(bad)).toBeNull()
      expect(r8d0621Line(bad)).toBe('')
      expect(r8d0621Level(bad)).toBe(0)
      expect(isR8D0621(bad)).toBe(false)
    }
  })

  it('r8d0621Ids 与表键一致', () => {
    expect(r8d0621Ids()).toEqual(Object.keys(R8D0621))
  })

  it('r8d0621Level / isR8D0621 一致', () => {
    for (const key of Object.keys(R8D0621)) expect(r8d0621Level(key)).toBe(r8d0621Of(key)!.level)
    const hit = Object.keys(R8D0621).find((k) => r8d0621Level(k) >= 1)!
    expect(isR8D0621(hit)).toBe(true)
    expect(isR8D0621('nope')).toBe(false)
  })

  it('r8d0621Line 含文字', () => {
    const key = Object.keys(R8D0621)[0]
    expect(r8d0621Line(key)).toContain(r8d0621Of(key)!.text)
  })
})
