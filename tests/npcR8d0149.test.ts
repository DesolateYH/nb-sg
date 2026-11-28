import { describe, it, expect } from 'vitest'
import { R8D0149, r8d0149Of, r8d0149Line, r8d0149Level, isR8D0149, r8d0149Ids } from '../shared/social/npcR8d0149'

describe('NPC 圆滑感', () => {
  it('每人都有圆滑感记录', () => {
    for (const key of Object.keys(R8D0149)) {
      const v = r8d0149Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0149Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0149)[0]
    const v = r8d0149Of(key)!
    v.text = '污染'
    expect(r8d0149Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0149Of(bad)).toBeNull()
      expect(r8d0149Line(bad)).toBe('')
      expect(r8d0149Level(bad)).toBe(0)
      expect(isR8D0149(bad)).toBe(false)
    }
  })

  it('r8d0149Ids 与表键一致', () => {
    expect(r8d0149Ids()).toEqual(Object.keys(R8D0149))
  })

  it('r8d0149Level / isR8D0149 一致', () => {
    for (const key of Object.keys(R8D0149)) expect(r8d0149Level(key)).toBe(r8d0149Of(key)!.level)
    const hit = Object.keys(R8D0149).find((k) => r8d0149Level(k) >= 4)!
    expect(isR8D0149(hit)).toBe(true)
    expect(isR8D0149('nope')).toBe(false)
  })

  it('r8d0149Line 含文字', () => {
    const key = Object.keys(R8D0149)[0]
    expect(r8d0149Line(key)).toContain(r8d0149Of(key)!.text)
  })
})
