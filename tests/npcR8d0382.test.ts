import { describe, it, expect } from 'vitest'
import { R8D0382, r8d0382Of, r8d0382Line, r8d0382Level, isR8D0382, r8d0382Ids } from '../shared/social/npcR8d0382'

describe('NPC 周到心', () => {
  it('每人都有周到心记录', () => {
    for (const key of Object.keys(R8D0382)) {
      const v = r8d0382Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0382Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0382)[0]
    const v = r8d0382Of(key)!
    v.text = '污染'
    expect(r8d0382Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0382Of(bad)).toBeNull()
      expect(r8d0382Line(bad)).toBe('')
      expect(r8d0382Level(bad)).toBe(0)
      expect(isR8D0382(bad)).toBe(false)
    }
  })

  it('r8d0382Ids 与表键一致', () => {
    expect(r8d0382Ids()).toEqual(Object.keys(R8D0382))
  })

  it('r8d0382Level / isR8D0382 一致', () => {
    for (const key of Object.keys(R8D0382)) expect(r8d0382Level(key)).toBe(r8d0382Of(key)!.level)
    const hit = Object.keys(R8D0382).find((k) => r8d0382Level(k) >= 2)!
    expect(isR8D0382(hit)).toBe(true)
    expect(isR8D0382('nope')).toBe(false)
  })

  it('r8d0382Line 含文字', () => {
    const key = Object.keys(R8D0382)[0]
    expect(r8d0382Line(key)).toContain(r8d0382Of(key)!.text)
  })
})
