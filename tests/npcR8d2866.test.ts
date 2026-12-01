import { describe, it, expect } from 'vitest'
import { R8D2866, r8d2866Of, r8d2866Line, r8d2866Level, isR8D2866, r8d2866Ids } from '../shared/social/npcR8d2866'

describe('NPC 自强肃', () => {
  it('每人都有自强肃记录', () => {
    for (const key of Object.keys(R8D2866)) {
      const v = r8d2866Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2866Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2866)[0]
    const v = r8d2866Of(key)!
    v.text = '污染'
    expect(r8d2866Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2866Of(bad)).toBeNull()
      expect(r8d2866Line(bad)).toBe('')
      expect(r8d2866Level(bad)).toBe(0)
      expect(isR8D2866(bad)).toBe(false)
    }
  })

  it('r8d2866Ids 与表键一致', () => {
    expect(r8d2866Ids()).toEqual(Object.keys(R8D2866))
  })

  it('r8d2866Level / isR8D2866 一致', () => {
    for (const key of Object.keys(R8D2866)) expect(r8d2866Level(key)).toBe(r8d2866Of(key)!.level)
    const hit = Object.keys(R8D2866).find((k) => r8d2866Level(k) >= 1)!
    expect(isR8D2866(hit)).toBe(true)
    expect(isR8D2866('nope')).toBe(false)
  })

  it('r8d2866Line 含文字', () => {
    const key = Object.keys(R8D2866)[0]
    expect(r8d2866Line(key)).toContain(r8d2866Of(key)!.text)
  })
})
