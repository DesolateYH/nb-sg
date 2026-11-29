import { describe, it, expect } from 'vitest'
import { R8D0667, r8d0667Of, r8d0667Line, r8d0667Level, isR8D0667, r8d0667Ids } from '../shared/social/npcR8d0667'

describe('NPC 自立韵', () => {
  it('每人都有自立韵记录', () => {
    for (const key of Object.keys(R8D0667)) {
      const v = r8d0667Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0667Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0667)[0]
    const v = r8d0667Of(key)!
    v.text = '污染'
    expect(r8d0667Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0667Of(bad)).toBeNull()
      expect(r8d0667Line(bad)).toBe('')
      expect(r8d0667Level(bad)).toBe(0)
      expect(isR8D0667(bad)).toBe(false)
    }
  })

  it('r8d0667Ids 与表键一致', () => {
    expect(r8d0667Ids()).toEqual(Object.keys(R8D0667))
  })

  it('r8d0667Level / isR8D0667 一致', () => {
    for (const key of Object.keys(R8D0667)) expect(r8d0667Level(key)).toBe(r8d0667Of(key)!.level)
    const hit = Object.keys(R8D0667).find((k) => r8d0667Level(k) >= 2)!
    expect(isR8D0667(hit)).toBe(true)
    expect(isR8D0667('nope')).toBe(false)
  })

  it('r8d0667Line 含文字', () => {
    const key = Object.keys(R8D0667)[0]
    expect(r8d0667Line(key)).toContain(r8d0667Of(key)!.text)
  })
})
