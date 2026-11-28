import { describe, it, expect } from 'vitest'
import { R8D0115, r8d0115Of, r8d0115Line, r8d0115Level, isR8D0115, r8d0115Ids } from '../shared/social/npcR8d0115'

describe('NPC 刚强感', () => {
  it('每人都有刚强感记录', () => {
    for (const key of Object.keys(R8D0115)) {
      const v = r8d0115Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0115Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0115)[0]
    const v = r8d0115Of(key)!
    v.text = '污染'
    expect(r8d0115Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0115Of(bad)).toBeNull()
      expect(r8d0115Line(bad)).toBe('')
      expect(r8d0115Level(bad)).toBe(0)
      expect(isR8D0115(bad)).toBe(false)
    }
  })

  it('r8d0115Ids 与表键一致', () => {
    expect(r8d0115Ids()).toEqual(Object.keys(R8D0115))
  })

  it('r8d0115Level / isR8D0115 一致', () => {
    for (const key of Object.keys(R8D0115)) expect(r8d0115Level(key)).toBe(r8d0115Of(key)!.level)
    const hit = Object.keys(R8D0115).find((k) => r8d0115Level(k) >= 5)!
    expect(isR8D0115(hit)).toBe(true)
    expect(isR8D0115('nope')).toBe(false)
  })

  it('r8d0115Line 含文字', () => {
    const key = Object.keys(R8D0115)[0]
    expect(r8d0115Line(key)).toContain(r8d0115Of(key)!.text)
  })
})
