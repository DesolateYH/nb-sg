import { describe, it, expect } from 'vitest'
import { R8D2512, r8d2512Of, r8d2512Line, r8d2512Level, isR8D2512, r8d2512Ids } from '../shared/social/npcR8d2512'

describe('NPC 镇定锐', () => {
  it('每人都有镇定锐记录', () => {
    for (const key of Object.keys(R8D2512)) {
      const v = r8d2512Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2512Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2512)[0]
    const v = r8d2512Of(key)!
    v.text = '污染'
    expect(r8d2512Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2512Of(bad)).toBeNull()
      expect(r8d2512Line(bad)).toBe('')
      expect(r8d2512Level(bad)).toBe(0)
      expect(isR8D2512(bad)).toBe(false)
    }
  })

  it('r8d2512Ids 与表键一致', () => {
    expect(r8d2512Ids()).toEqual(Object.keys(R8D2512))
  })

  it('r8d2512Level / isR8D2512 一致', () => {
    for (const key of Object.keys(R8D2512)) expect(r8d2512Level(key)).toBe(r8d2512Of(key)!.level)
    const hit = Object.keys(R8D2512).find((k) => r8d2512Level(k) >= 2)!
    expect(isR8D2512(hit)).toBe(true)
    expect(isR8D2512('nope')).toBe(false)
  })

  it('r8d2512Line 含文字', () => {
    const key = Object.keys(R8D2512)[0]
    expect(r8d2512Line(key)).toContain(r8d2512Of(key)!.text)
  })
})
