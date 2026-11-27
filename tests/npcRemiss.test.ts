import { describe, it, expect } from 'vitest'
import { REMISSES, remissOf, remissLine, remissLevel, isRemiss, remissIds } from '../shared/social/npcRemiss'

describe('NPC 玩忽职守', () => {
  it('每人都有玩忽职守记录', () => {
    for (const key of Object.keys(REMISSES)) {
      const v = remissOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('remissOf 返回副本，未知给 null', () => {
    const key = Object.keys(REMISSES)[0]
    const v = remissOf(key)!
    v.text = '污染'
    expect(remissOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(remissOf(bad)).toBeNull()
      expect(remissLine(bad)).toBe('')
      expect(remissLevel(bad)).toBe(0)
      expect(isRemiss(bad)).toBe(false)
    }
  })

  it('remissIds 与表键一致', () => {
    expect(remissIds()).toEqual(Object.keys(REMISSES))
  })

  it('remissLevel / isRemiss 一致', () => {
    for (const key of Object.keys(REMISSES)) expect(remissLevel(key)).toBe(remissOf(key)!.level)
    const hit = Object.keys(REMISSES).find((k) => remissLevel(k) >= 6)!
    expect(isRemiss(hit)).toBe(true)
    expect(isRemiss('nope')).toBe(false)
  })

  it('remissLine 含文字', () => {
    const key = Object.keys(REMISSES)[0]
    expect(remissLine(key)).toContain(remissOf(key)!.text)
  })
})
