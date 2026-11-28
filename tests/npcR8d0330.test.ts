import { describe, it, expect } from 'vitest'
import { R8D0330, r8d0330Of, r8d0330Line, r8d0330Level, isR8D0330, r8d0330Ids } from '../shared/social/npcR8d0330'

describe('NPC 诚恳心', () => {
  it('每人都有诚恳心记录', () => {
    for (const key of Object.keys(R8D0330)) {
      const v = r8d0330Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0330Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0330)[0]
    const v = r8d0330Of(key)!
    v.text = '污染'
    expect(r8d0330Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0330Of(bad)).toBeNull()
      expect(r8d0330Line(bad)).toBe('')
      expect(r8d0330Level(bad)).toBe(0)
      expect(isR8D0330(bad)).toBe(false)
    }
  })

  it('r8d0330Ids 与表键一致', () => {
    expect(r8d0330Ids()).toEqual(Object.keys(R8D0330))
  })

  it('r8d0330Level / isR8D0330 一致', () => {
    for (const key of Object.keys(R8D0330)) expect(r8d0330Level(key)).toBe(r8d0330Of(key)!.level)
    const hit = Object.keys(R8D0330).find((k) => r8d0330Level(k) >= 5)!
    expect(isR8D0330(hit)).toBe(true)
    expect(isR8D0330('nope')).toBe(false)
  })

  it('r8d0330Line 含文字', () => {
    const key = Object.keys(R8D0330)[0]
    expect(r8d0330Line(key)).toContain(r8d0330Of(key)!.text)
  })
})
