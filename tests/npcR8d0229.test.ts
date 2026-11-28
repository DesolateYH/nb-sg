import { describe, it, expect } from 'vitest'
import { R8D0229, r8d0229Of, r8d0229Line, r8d0229Level, isR8D0229, r8d0229Ids } from '../shared/social/npcR8d0229'

describe('NPC 忠厚性', () => {
  it('每人都有忠厚性记录', () => {
    for (const key of Object.keys(R8D0229)) {
      const v = r8d0229Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0229Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0229)[0]
    const v = r8d0229Of(key)!
    v.text = '污染'
    expect(r8d0229Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0229Of(bad)).toBeNull()
      expect(r8d0229Line(bad)).toBe('')
      expect(r8d0229Level(bad)).toBe(0)
      expect(isR8D0229(bad)).toBe(false)
    }
  })

  it('r8d0229Ids 与表键一致', () => {
    expect(r8d0229Ids()).toEqual(Object.keys(R8D0229))
  })

  it('r8d0229Level / isR8D0229 一致', () => {
    for (const key of Object.keys(R8D0229)) expect(r8d0229Level(key)).toBe(r8d0229Of(key)!.level)
    const hit = Object.keys(R8D0229).find((k) => r8d0229Level(k) >= 4)!
    expect(isR8D0229(hit)).toBe(true)
    expect(isR8D0229('nope')).toBe(false)
  })

  it('r8d0229Line 含文字', () => {
    const key = Object.keys(R8D0229)[0]
    expect(r8d0229Line(key)).toContain(r8d0229Of(key)!.text)
  })
})
