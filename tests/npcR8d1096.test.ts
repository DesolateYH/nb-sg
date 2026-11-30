import { describe, it, expect } from 'vitest'
import { R8D1096, r8d1096Of, r8d1096Line, r8d1096Level, isR8D1096, r8d1096Ids } from '../shared/social/npcR8d1096'

describe('NPC 专心志', () => {
  it('每人都有专心志记录', () => {
    for (const key of Object.keys(R8D1096)) {
      const v = r8d1096Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1096Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1096)[0]
    const v = r8d1096Of(key)!
    v.text = '污染'
    expect(r8d1096Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1096Of(bad)).toBeNull()
      expect(r8d1096Line(bad)).toBe('')
      expect(r8d1096Level(bad)).toBe(0)
      expect(isR8D1096(bad)).toBe(false)
    }
  })

  it('r8d1096Ids 与表键一致', () => {
    expect(r8d1096Ids()).toEqual(Object.keys(R8D1096))
  })

  it('r8d1096Level / isR8D1096 一致', () => {
    for (const key of Object.keys(R8D1096)) expect(r8d1096Level(key)).toBe(r8d1096Of(key)!.level)
    const hit = Object.keys(R8D1096).find((k) => r8d1096Level(k) >= 1)!
    expect(isR8D1096(hit)).toBe(true)
    expect(isR8D1096('nope')).toBe(false)
  })

  it('r8d1096Line 含文字', () => {
    const key = Object.keys(R8D1096)[0]
    expect(r8d1096Line(key)).toContain(r8d1096Of(key)!.text)
  })
})
