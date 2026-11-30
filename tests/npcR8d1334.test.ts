import { describe, it, expect } from 'vitest'
import { R8D1334, r8d1334Of, r8d1334Line, r8d1334Level, isR8D1334, r8d1334Ids } from '../shared/social/npcR8d1334'

describe('NPC 乐观念', () => {
  it('每人都有乐观念记录', () => {
    for (const key of Object.keys(R8D1334)) {
      const v = r8d1334Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1334Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1334)[0]
    const v = r8d1334Of(key)!
    v.text = '污染'
    expect(r8d1334Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1334Of(bad)).toBeNull()
      expect(r8d1334Line(bad)).toBe('')
      expect(r8d1334Level(bad)).toBe(0)
      expect(isR8D1334(bad)).toBe(false)
    }
  })

  it('r8d1334Ids 与表键一致', () => {
    expect(r8d1334Ids()).toEqual(Object.keys(R8D1334))
  })

  it('r8d1334Level / isR8D1334 一致', () => {
    for (const key of Object.keys(R8D1334)) expect(r8d1334Level(key)).toBe(r8d1334Of(key)!.level)
    const hit = Object.keys(R8D1334).find((k) => r8d1334Level(k) >= 4)!
    expect(isR8D1334(hit)).toBe(true)
    expect(isR8D1334('nope')).toBe(false)
  })

  it('r8d1334Line 含文字', () => {
    const key = Object.keys(R8D1334)[0]
    expect(r8d1334Line(key)).toContain(r8d1334Of(key)!.text)
  })
})
