import { describe, it, expect } from 'vitest'
import { R8D0869, r8d0869Of, r8d0869Line, r8d0869Level, isR8D0869, r8d0869Ids } from '../shared/social/npcR8d0869'

describe('NPC 英勇胆', () => {
  it('每人都有英勇胆记录', () => {
    for (const key of Object.keys(R8D0869)) {
      const v = r8d0869Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0869Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0869)[0]
    const v = r8d0869Of(key)!
    v.text = '污染'
    expect(r8d0869Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0869Of(bad)).toBeNull()
      expect(r8d0869Line(bad)).toBe('')
      expect(r8d0869Level(bad)).toBe(0)
      expect(isR8D0869(bad)).toBe(false)
    }
  })

  it('r8d0869Ids 与表键一致', () => {
    expect(r8d0869Ids()).toEqual(Object.keys(R8D0869))
  })

  it('r8d0869Level / isR8D0869 一致', () => {
    for (const key of Object.keys(R8D0869)) expect(r8d0869Level(key)).toBe(r8d0869Of(key)!.level)
    const hit = Object.keys(R8D0869).find((k) => r8d0869Level(k) >= 4)!
    expect(isR8D0869(hit)).toBe(true)
    expect(isR8D0869('nope')).toBe(false)
  })

  it('r8d0869Line 含文字', () => {
    const key = Object.keys(R8D0869)[0]
    expect(r8d0869Line(key)).toContain(r8d0869Of(key)!.text)
  })
})
