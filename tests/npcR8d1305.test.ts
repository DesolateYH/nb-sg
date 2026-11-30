import { describe, it, expect } from 'vitest'
import { R8D1305, r8d1305Of, r8d1305Line, r8d1305Level, isR8D1305, r8d1305Ids } from '../shared/social/npcR8d1305'

describe('NPC 敏锐念', () => {
  it('每人都有敏锐念记录', () => {
    for (const key of Object.keys(R8D1305)) {
      const v = r8d1305Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1305Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1305)[0]
    const v = r8d1305Of(key)!
    v.text = '污染'
    expect(r8d1305Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1305Of(bad)).toBeNull()
      expect(r8d1305Line(bad)).toBe('')
      expect(r8d1305Level(bad)).toBe(0)
      expect(isR8D1305(bad)).toBe(false)
    }
  })

  it('r8d1305Ids 与表键一致', () => {
    expect(r8d1305Ids()).toEqual(Object.keys(R8D1305))
  })

  it('r8d1305Level / isR8D1305 一致', () => {
    for (const key of Object.keys(R8D1305)) expect(r8d1305Level(key)).toBe(r8d1305Of(key)!.level)
    const hit = Object.keys(R8D1305).find((k) => r8d1305Level(k) >= 5)!
    expect(isR8D1305(hit)).toBe(true)
    expect(isR8D1305('nope')).toBe(false)
  })

  it('r8d1305Line 含文字', () => {
    const key = Object.keys(R8D1305)[0]
    expect(r8d1305Line(key)).toContain(r8d1305Of(key)!.text)
  })
})
