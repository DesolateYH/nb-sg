import { describe, it, expect } from 'vitest'
import { R8D1268, r8d1268Of, r8d1268Line, r8d1268Level, isR8D1268, r8d1268Ids } from '../shared/social/npcR8d1268'

describe('NPC 勇猛意', () => {
  it('每人都有勇猛意记录', () => {
    for (const key of Object.keys(R8D1268)) {
      const v = r8d1268Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1268Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1268)[0]
    const v = r8d1268Of(key)!
    v.text = '污染'
    expect(r8d1268Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1268Of(bad)).toBeNull()
      expect(r8d1268Line(bad)).toBe('')
      expect(r8d1268Level(bad)).toBe(0)
      expect(isR8D1268(bad)).toBe(false)
    }
  })

  it('r8d1268Ids 与表键一致', () => {
    expect(r8d1268Ids()).toEqual(Object.keys(R8D1268))
  })

  it('r8d1268Level / isR8D1268 一致', () => {
    for (const key of Object.keys(R8D1268)) expect(r8d1268Level(key)).toBe(r8d1268Of(key)!.level)
    const hit = Object.keys(R8D1268).find((k) => r8d1268Level(k) >= 3)!
    expect(isR8D1268(hit)).toBe(true)
    expect(isR8D1268('nope')).toBe(false)
  })

  it('r8d1268Line 含文字', () => {
    const key = Object.keys(R8D1268)[0]
    expect(r8d1268Line(key)).toContain(r8d1268Of(key)!.text)
  })
})
