import { describe, it, expect } from 'vitest'
import { EMPATHIES, empathyOf, empathyLine, empathyLevel, isEmpathetic, empathyIds } from '../shared/social/npcEmpathy'

describe('NPC 同理心', () => {
  it('每人都有同理心记录', () => {
    for (const key of Object.keys(EMPATHIES)) {
      const v = empathyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('empathyOf 返回副本，未知给 null', () => {
    const key = Object.keys(EMPATHIES)[0]
    const v = empathyOf(key)!
    v.text = '污染'
    expect(empathyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(empathyOf(bad)).toBeNull()
      expect(empathyLine(bad)).toBe('')
      expect(empathyLevel(bad)).toBe(0)
      expect(isEmpathetic(bad)).toBe(false)
    }
  })

  it('empathyIds 与表键一致', () => {
    expect(empathyIds()).toEqual(Object.keys(EMPATHIES))
  })

  it('empathyLevel / isEmpathetic 一致', () => {
    for (const key of Object.keys(EMPATHIES)) expect(empathyLevel(key)).toBe(empathyOf(key)!.level)
    const hit = Object.keys(EMPATHIES).find((k) => empathyLevel(k) >= 7)!
    expect(isEmpathetic(hit)).toBe(true)
    expect(isEmpathetic('nope')).toBe(false)
  })

  it('empathyLine 含文字', () => {
    const key = Object.keys(EMPATHIES)[0]
    expect(empathyLine(key)).toContain(empathyOf(key)!.text)
  })
})
