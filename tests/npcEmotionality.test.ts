import { describe, it, expect } from 'vitest'
import { EMOTIONALITIES, emotionalityOf, emotionalityLine, emotionalityLevel, isEmotional, emotionalityIds } from '../shared/social/npcEmotionality'

describe('NPC 情绪化', () => {
  it('每人都有情绪化记录', () => {
    for (const key of Object.keys(EMOTIONALITIES)) {
      const v = emotionalityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('emotionalityOf 返回副本，未知给 null', () => {
    const key = Object.keys(EMOTIONALITIES)[0]
    const v = emotionalityOf(key)!
    v.text = '污染'
    expect(emotionalityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(emotionalityOf(bad)).toBeNull()
      expect(emotionalityLine(bad)).toBe('')
      expect(emotionalityLevel(bad)).toBe(0)
      expect(isEmotional(bad)).toBe(false)
    }
  })

  it('emotionalityIds 与表键一致', () => {
    expect(emotionalityIds()).toEqual(Object.keys(EMOTIONALITIES))
  })

  it('emotionalityLevel / isEmotional 一致', () => {
    for (const key of Object.keys(EMOTIONALITIES)) expect(emotionalityLevel(key)).toBe(emotionalityOf(key)!.level)
    const hit = Object.keys(EMOTIONALITIES).find((k) => emotionalityLevel(k) >= 6)!
    expect(isEmotional(hit)).toBe(true)
    expect(isEmotional('nope')).toBe(false)
  })

  it('emotionalityLine 含文字', () => {
    const key = Object.keys(EMOTIONALITIES)[0]
    expect(emotionalityLine(key)).toContain(emotionalityOf(key)!.text)
  })
})
