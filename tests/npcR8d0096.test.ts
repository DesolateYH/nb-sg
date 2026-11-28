import { describe, it, expect } from 'vitest'
import { R8D0096, r8d0096Of, r8d0096Line, r8d0096Level, isR8D0096, r8d0096Ids } from '../shared/social/npcR8d0096'

describe('NPC 专心度', () => {
  it('每人都有专心度记录', () => {
    for (const key of Object.keys(R8D0096)) {
      const v = r8d0096Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0096Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0096)[0]
    const v = r8d0096Of(key)!
    v.text = '污染'
    expect(r8d0096Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0096Of(bad)).toBeNull()
      expect(r8d0096Line(bad)).toBe('')
      expect(r8d0096Level(bad)).toBe(0)
      expect(isR8D0096(bad)).toBe(false)
    }
  })

  it('r8d0096Ids 与表键一致', () => {
    expect(r8d0096Ids()).toEqual(Object.keys(R8D0096))
  })

  it('r8d0096Level / isR8D0096 一致', () => {
    for (const key of Object.keys(R8D0096)) expect(r8d0096Level(key)).toBe(r8d0096Of(key)!.level)
    const hit = Object.keys(R8D0096).find((k) => r8d0096Level(k) >= 1)!
    expect(isR8D0096(hit)).toBe(true)
    expect(isR8D0096('nope')).toBe(false)
  })

  it('r8d0096Line 含文字', () => {
    const key = Object.keys(R8D0096)[0]
    expect(r8d0096Line(key)).toContain(r8d0096Of(key)!.text)
  })
})
