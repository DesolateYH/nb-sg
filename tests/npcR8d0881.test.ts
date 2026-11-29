import { describe, it, expect } from 'vitest'
import { R8D0881, r8d0881Of, r8d0881Line, r8d0881Level, isR8D0881, r8d0881Ids } from '../shared/social/npcR8d0881'

describe('NPC 体贴胆', () => {
  it('每人都有体贴胆记录', () => {
    for (const key of Object.keys(R8D0881)) {
      const v = r8d0881Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0881Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0881)[0]
    const v = r8d0881Of(key)!
    v.text = '污染'
    expect(r8d0881Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0881Of(bad)).toBeNull()
      expect(r8d0881Line(bad)).toBe('')
      expect(r8d0881Level(bad)).toBe(0)
      expect(isR8D0881(bad)).toBe(false)
    }
  })

  it('r8d0881Ids 与表键一致', () => {
    expect(r8d0881Ids()).toEqual(Object.keys(R8D0881))
  })

  it('r8d0881Level / isR8D0881 一致', () => {
    for (const key of Object.keys(R8D0881)) expect(r8d0881Level(key)).toBe(r8d0881Of(key)!.level)
    const hit = Object.keys(R8D0881).find((k) => r8d0881Level(k) >= 1)!
    expect(isR8D0881(hit)).toBe(true)
    expect(isR8D0881('nope')).toBe(false)
  })

  it('r8d0881Line 含文字', () => {
    const key = Object.keys(R8D0881)[0]
    expect(r8d0881Line(key)).toContain(r8d0881Of(key)!.text)
  })
})
