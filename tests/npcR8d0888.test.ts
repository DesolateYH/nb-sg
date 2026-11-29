import { describe, it, expect } from 'vitest'
import { R8D0888, r8d0888Of, r8d0888Line, r8d0888Level, isR8D0888, r8d0888Ids } from '../shared/social/npcR8d0888'

describe('NPC 清白胆', () => {
  it('每人都有清白胆记录', () => {
    for (const key of Object.keys(R8D0888)) {
      const v = r8d0888Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0888Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0888)[0]
    const v = r8d0888Of(key)!
    v.text = '污染'
    expect(r8d0888Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0888Of(bad)).toBeNull()
      expect(r8d0888Line(bad)).toBe('')
      expect(r8d0888Level(bad)).toBe(0)
      expect(isR8D0888(bad)).toBe(false)
    }
  })

  it('r8d0888Ids 与表键一致', () => {
    expect(r8d0888Ids()).toEqual(Object.keys(R8D0888))
  })

  it('r8d0888Level / isR8D0888 一致', () => {
    for (const key of Object.keys(R8D0888)) expect(r8d0888Level(key)).toBe(r8d0888Of(key)!.level)
    const hit = Object.keys(R8D0888).find((k) => r8d0888Level(k) >= 3)!
    expect(isR8D0888(hit)).toBe(true)
    expect(isR8D0888('nope')).toBe(false)
  })

  it('r8d0888Line 含文字', () => {
    const key = Object.keys(R8D0888)[0]
    expect(r8d0888Line(key)).toContain(r8d0888Of(key)!.text)
  })
})
