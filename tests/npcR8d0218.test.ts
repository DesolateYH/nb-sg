import { describe, it, expect } from 'vitest'
import { R8D0218, r8d0218Of, r8d0218Line, r8d0218Level, isR8D0218, r8d0218Ids } from '../shared/social/npcR8d0218'

describe('NPC 勤勉性', () => {
  it('每人都有勤勉性记录', () => {
    for (const key of Object.keys(R8D0218)) {
      const v = r8d0218Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0218Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0218)[0]
    const v = r8d0218Of(key)!
    v.text = '污染'
    expect(r8d0218Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0218Of(bad)).toBeNull()
      expect(r8d0218Line(bad)).toBe('')
      expect(r8d0218Level(bad)).toBe(0)
      expect(isR8D0218(bad)).toBe(false)
    }
  })

  it('r8d0218Ids 与表键一致', () => {
    expect(r8d0218Ids()).toEqual(Object.keys(R8D0218))
  })

  it('r8d0218Level / isR8D0218 一致', () => {
    for (const key of Object.keys(R8D0218)) expect(r8d0218Level(key)).toBe(r8d0218Of(key)!.level)
    const hit = Object.keys(R8D0218).find((k) => r8d0218Level(k) >= 3)!
    expect(isR8D0218(hit)).toBe(true)
    expect(isR8D0218('nope')).toBe(false)
  })

  it('r8d0218Line 含文字', () => {
    const key = Object.keys(R8D0218)[0]
    expect(r8d0218Line(key)).toContain(r8d0218Of(key)!.text)
  })
})
