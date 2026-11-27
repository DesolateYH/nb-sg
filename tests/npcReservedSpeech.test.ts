import { describe, it, expect } from 'vitest'
import { RESERVEDSPEECHS, reservedSpeechOf, reservedSpeechLine, reservedSpeechLevel, isReservedSpeech, reservedSpeechIds } from '../shared/social/npcReservedSpeech'

describe('NPC 惜字如金', () => {
  it('每人都有惜字如金记录', () => {
    for (const key of Object.keys(RESERVEDSPEECHS)) {
      const v = reservedSpeechOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('reservedSpeechOf 返回副本，未知给 null', () => {
    const key = Object.keys(RESERVEDSPEECHS)[0]
    const v = reservedSpeechOf(key)!
    v.text = '污染'
    expect(reservedSpeechOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(reservedSpeechOf(bad)).toBeNull()
      expect(reservedSpeechLine(bad)).toBe('')
      expect(reservedSpeechLevel(bad)).toBe(0)
      expect(isReservedSpeech(bad)).toBe(false)
    }
  })

  it('reservedSpeechIds 与表键一致', () => {
    expect(reservedSpeechIds()).toEqual(Object.keys(RESERVEDSPEECHS))
  })

  it('reservedSpeechLevel / isReservedSpeech 一致', () => {
    for (const key of Object.keys(RESERVEDSPEECHS)) expect(reservedSpeechLevel(key)).toBe(reservedSpeechOf(key)!.level)
    const hit = Object.keys(RESERVEDSPEECHS).find((k) => reservedSpeechLevel(k) >= 6)!
    expect(isReservedSpeech(hit)).toBe(true)
    expect(isReservedSpeech('nope')).toBe(false)
  })

  it('reservedSpeechLine 含文字', () => {
    const key = Object.keys(RESERVEDSPEECHS)[0]
    expect(reservedSpeechLine(key)).toContain(reservedSpeechOf(key)!.text)
  })
})
