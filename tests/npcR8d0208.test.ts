import { describe, it, expect } from 'vitest'
import { R8D0208, r8d0208Of, r8d0208Line, r8d0208Level, isR8D0208, r8d0208Ids } from '../shared/social/npcR8d0208'

describe('NPC 沉稳性', () => {
  it('每人都有沉稳性记录', () => {
    for (const key of Object.keys(R8D0208)) {
      const v = r8d0208Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0208Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0208)[0]
    const v = r8d0208Of(key)!
    v.text = '污染'
    expect(r8d0208Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0208Of(bad)).toBeNull()
      expect(r8d0208Line(bad)).toBe('')
      expect(r8d0208Level(bad)).toBe(0)
      expect(isR8D0208(bad)).toBe(false)
    }
  })

  it('r8d0208Ids 与表键一致', () => {
    expect(r8d0208Ids()).toEqual(Object.keys(R8D0208))
  })

  it('r8d0208Level / isR8D0208 一致', () => {
    for (const key of Object.keys(R8D0208)) expect(r8d0208Level(key)).toBe(r8d0208Of(key)!.level)
    const hit = Object.keys(R8D0208).find((k) => r8d0208Level(k) >= 3)!
    expect(isR8D0208(hit)).toBe(true)
    expect(isR8D0208('nope')).toBe(false)
  })

  it('r8d0208Line 含文字', () => {
    const key = Object.keys(R8D0208)[0]
    expect(r8d0208Line(key)).toContain(r8d0208Of(key)!.text)
  })
})
