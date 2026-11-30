import { describe, it, expect } from 'vitest'
import { R8D2096, r8d2096Of, r8d2096Line, r8d2096Level, isR8D2096, r8d2096Ids } from '../shared/social/npcR8d2096'

describe('NPC 专心风', () => {
  it('每人都有专心风记录', () => {
    for (const key of Object.keys(R8D2096)) {
      const v = r8d2096Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2096Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2096)[0]
    const v = r8d2096Of(key)!
    v.text = '污染'
    expect(r8d2096Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2096Of(bad)).toBeNull()
      expect(r8d2096Line(bad)).toBe('')
      expect(r8d2096Level(bad)).toBe(0)
      expect(isR8D2096(bad)).toBe(false)
    }
  })

  it('r8d2096Ids 与表键一致', () => {
    expect(r8d2096Ids()).toEqual(Object.keys(R8D2096))
  })

  it('r8d2096Level / isR8D2096 一致', () => {
    for (const key of Object.keys(R8D2096)) expect(r8d2096Level(key)).toBe(r8d2096Of(key)!.level)
    const hit = Object.keys(R8D2096).find((k) => r8d2096Level(k) >= 1)!
    expect(isR8D2096(hit)).toBe(true)
    expect(isR8D2096('nope')).toBe(false)
  })

  it('r8d2096Line 含文字', () => {
    const key = Object.keys(R8D2096)[0]
    expect(r8d2096Line(key)).toContain(r8d2096Of(key)!.text)
  })
})
