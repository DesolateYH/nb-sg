import { describe, it, expect } from 'vitest'
import { SOLEMNMOODS, solemnMoodOf, solemnMoodLine, solemnMoodLevel, isSolemnMood, solemnMoodIds } from '../shared/social/npcSolemnMood'

describe('NPC 肃穆', () => {
  it('每人都有肃穆记录', () => {
    for (const key of Object.keys(SOLEMNMOODS)) {
      const v = solemnMoodOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('solemnMoodOf 返回副本，未知给 null', () => {
    const key = Object.keys(SOLEMNMOODS)[0]
    const v = solemnMoodOf(key)!
    v.text = '污染'
    expect(solemnMoodOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(solemnMoodOf(bad)).toBeNull()
      expect(solemnMoodLine(bad)).toBe('')
      expect(solemnMoodLevel(bad)).toBe(0)
      expect(isSolemnMood(bad)).toBe(false)
    }
  })

  it('solemnMoodIds 与表键一致', () => {
    expect(solemnMoodIds()).toEqual(Object.keys(SOLEMNMOODS))
  })

  it('solemnMoodLevel / isSolemnMood 一致', () => {
    for (const key of Object.keys(SOLEMNMOODS)) expect(solemnMoodLevel(key)).toBe(solemnMoodOf(key)!.level)
    const hit = Object.keys(SOLEMNMOODS).find((k) => solemnMoodLevel(k) >= 7)!
    expect(isSolemnMood(hit)).toBe(true)
    expect(isSolemnMood('nope')).toBe(false)
  })

  it('solemnMoodLine 含文字', () => {
    const key = Object.keys(SOLEMNMOODS)[0]
    expect(solemnMoodLine(key)).toContain(solemnMoodOf(key)!.text)
  })
})
