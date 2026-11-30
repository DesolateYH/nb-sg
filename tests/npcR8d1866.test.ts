import { describe, it, expect } from 'vitest'
import { R8D1866, r8d1866Of, r8d1866Line, r8d1866Level, isR8D1866, r8d1866Ids } from '../shared/social/npcR8d1866'

describe('NPC 自强格', () => {
  it('每人都有自强格记录', () => {
    for (const key of Object.keys(R8D1866)) {
      const v = r8d1866Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1866Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1866)[0]
    const v = r8d1866Of(key)!
    v.text = '污染'
    expect(r8d1866Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1866Of(bad)).toBeNull()
      expect(r8d1866Line(bad)).toBe('')
      expect(r8d1866Level(bad)).toBe(0)
      expect(isR8D1866(bad)).toBe(false)
    }
  })

  it('r8d1866Ids 与表键一致', () => {
    expect(r8d1866Ids()).toEqual(Object.keys(R8D1866))
  })

  it('r8d1866Level / isR8D1866 一致', () => {
    for (const key of Object.keys(R8D1866)) expect(r8d1866Level(key)).toBe(r8d1866Of(key)!.level)
    const hit = Object.keys(R8D1866).find((k) => r8d1866Level(k) >= 1)!
    expect(isR8D1866(hit)).toBe(true)
    expect(isR8D1866('nope')).toBe(false)
  })

  it('r8d1866Line 含文字', () => {
    const key = Object.keys(R8D1866)[0]
    expect(r8d1866Line(key)).toContain(r8d1866Of(key)!.text)
  })
})
