import { describe, it, expect } from 'vitest'
import { SCRUPULOUSMINDS, scrupulousMindOf, scrupulousMindLine, scrupulousMindLevel, isScrupulousMind, scrupulousMindIds } from '../shared/social/npcScrupulousMind'

describe('NPC 拘泥', () => {
  it('每人都有拘泥记录', () => {
    for (const key of Object.keys(SCRUPULOUSMINDS)) {
      const v = scrupulousMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('scrupulousMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(SCRUPULOUSMINDS)[0]
    const v = scrupulousMindOf(key)!
    v.text = '污染'
    expect(scrupulousMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(scrupulousMindOf(bad)).toBeNull()
      expect(scrupulousMindLine(bad)).toBe('')
      expect(scrupulousMindLevel(bad)).toBe(0)
      expect(isScrupulousMind(bad)).toBe(false)
    }
  })

  it('scrupulousMindIds 与表键一致', () => {
    expect(scrupulousMindIds()).toEqual(Object.keys(SCRUPULOUSMINDS))
  })

  it('scrupulousMindLevel / isScrupulousMind 一致', () => {
    for (const key of Object.keys(SCRUPULOUSMINDS)) expect(scrupulousMindLevel(key)).toBe(scrupulousMindOf(key)!.level)
    const hit = Object.keys(SCRUPULOUSMINDS).find((k) => scrupulousMindLevel(k) >= 7)!
    expect(isScrupulousMind(hit)).toBe(true)
    expect(isScrupulousMind('nope')).toBe(false)
  })

  it('scrupulousMindLine 含文字', () => {
    const key = Object.keys(SCRUPULOUSMINDS)[0]
    expect(scrupulousMindLine(key)).toContain(scrupulousMindOf(key)!.text)
  })
})
