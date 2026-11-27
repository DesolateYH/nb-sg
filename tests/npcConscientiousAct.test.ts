import { describe, it, expect } from 'vitest'
import { CONSCIENTIOUSACTS, conscientiousActOf, conscientiousActLine, conscientiousActLevel, isConscientiousAct, conscientiousActIds } from '../shared/social/npcConscientiousAct'

describe('NPC 尽职', () => {
  it('每人都有尽职记录', () => {
    for (const key of Object.keys(CONSCIENTIOUSACTS)) {
      const v = conscientiousActOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('conscientiousActOf 返回副本，未知给 null', () => {
    const key = Object.keys(CONSCIENTIOUSACTS)[0]
    const v = conscientiousActOf(key)!
    v.text = '污染'
    expect(conscientiousActOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(conscientiousActOf(bad)).toBeNull()
      expect(conscientiousActLine(bad)).toBe('')
      expect(conscientiousActLevel(bad)).toBe(0)
      expect(isConscientiousAct(bad)).toBe(false)
    }
  })

  it('conscientiousActIds 与表键一致', () => {
    expect(conscientiousActIds()).toEqual(Object.keys(CONSCIENTIOUSACTS))
  })

  it('conscientiousActLevel / isConscientiousAct 一致', () => {
    for (const key of Object.keys(CONSCIENTIOUSACTS)) expect(conscientiousActLevel(key)).toBe(conscientiousActOf(key)!.level)
    const hit = Object.keys(CONSCIENTIOUSACTS).find((k) => conscientiousActLevel(k) >= 7)!
    expect(isConscientiousAct(hit)).toBe(true)
    expect(isConscientiousAct('nope')).toBe(false)
  })

  it('conscientiousActLine 含文字', () => {
    const key = Object.keys(CONSCIENTIOUSACTS)[0]
    expect(conscientiousActLine(key)).toContain(conscientiousActOf(key)!.text)
  })
})
