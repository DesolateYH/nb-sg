import { describe, it, expect } from 'vitest'
import { isNightShichen, nightLine, nightTalkFor } from '../shared/world/nightTalk'
import { SHICHEN } from '../shared/world/shichen'

describe('nightTalk — 仅夜间触发的 NPC 台词', () => {
  it('五个夜间时辰被识别，白昼不被识别', () => {
    const nights = SHICHEN.filter((s) => isNightShichen(s.name))
    expect(nights.length).toBe(5)
    expect(isNightShichen('午时')).toBe(false)
    expect(isNightShichen('nope')).toBe(false)
  })

  it('三名 NPC 在每个夜间时辰都有专属台词', () => {
    for (const id of ['huolang', 'xuanshangpai', 'tiejiang']) {
      const rows = nightTalkFor(id)
      expect(rows.length).toBe(5)
      expect(rows.every((r) => r.text.length > 0)).toBe(true)
    }
  })

  it('nightLine 在夜间时辰给台词，白昼给空串', () => {
    expect(nightLine('huolang', '子时').length).toBeGreaterThan(0)
    expect(nightLine('huolang', '午时')).toBe('')
    expect(nightLine('huolang', 'nope')).toBe('')
  })

  it('同一 NPC 不同夜辰台词不同', () => {
    const rows = nightTalkFor('huolang').map((r) => r.text)
    expect(new Set(rows).size).toBe(rows.length)
  })

  it('未知 NPC / 原型键返回空', () => {
    expect(nightLine('nope', '子时')).toBe('')
    expect(nightLine('toString', '子时')).toBe('')
    expect(nightTalkFor('nope')).toEqual([])
  })
})
