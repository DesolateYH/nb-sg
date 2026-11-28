import { describe, it, expect } from 'vitest'
import { R8D0268, r8d0268Of, r8d0268Line, r8d0268Level, isR8D0268, r8d0268Ids } from '../shared/social/npcR8d0268'

describe('NPC 勇猛性', () => {
  it('每人都有勇猛性记录', () => {
    for (const key of Object.keys(R8D0268)) {
      const v = r8d0268Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0268Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0268)[0]
    const v = r8d0268Of(key)!
    v.text = '污染'
    expect(r8d0268Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0268Of(bad)).toBeNull()
      expect(r8d0268Line(bad)).toBe('')
      expect(r8d0268Level(bad)).toBe(0)
      expect(isR8D0268(bad)).toBe(false)
    }
  })

  it('r8d0268Ids 与表键一致', () => {
    expect(r8d0268Ids()).toEqual(Object.keys(R8D0268))
  })

  it('r8d0268Level / isR8D0268 一致', () => {
    for (const key of Object.keys(R8D0268)) expect(r8d0268Level(key)).toBe(r8d0268Of(key)!.level)
    const hit = Object.keys(R8D0268).find((k) => r8d0268Level(k) >= 3)!
    expect(isR8D0268(hit)).toBe(true)
    expect(isR8D0268('nope')).toBe(false)
  })

  it('r8d0268Line 含文字', () => {
    const key = Object.keys(R8D0268)[0]
    expect(r8d0268Line(key)).toContain(r8d0268Of(key)!.text)
  })
})
