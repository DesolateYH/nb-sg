import { describe, it, expect } from 'vitest'
import { ambientLine, ambientLines, AMBIENT_TERRAINS } from '../shared/world/regionAmbient'

describe('regionAmbient — 按 tick 轮换的地带旁白', () => {
  it('四带各有三条旁白', () => {
    expect(AMBIENT_TERRAINS.length).toBe(4)
    for (const t of AMBIENT_TERRAINS) {
      const rows = ambientLines(t)
      expect(rows.length).toBe(3)
      expect(rows.every((s) => s.length > 0)).toBe(true)
      expect(new Set(rows).size).toBe(3)
    }
  })

  it('旁白按 tick 轮换，同 tick 同结果', () => {
    const a = ambientLine('bamboo', 0)
    const b = ambientLine('bamboo', 1)
    expect(a).toBe(ambientLine('bamboo', 0))
    expect(b).toBe(ambientLine('bamboo', 1))
    // 三条里至少出现两条不同（不应恒为同一句）
    const seen = new Set<string>()
    for (let i = 0; i < 30; i++) seen.add(ambientLine('bamboo', i * 400))
    expect(seen.size).toBe(3)
  })

  it('坏输入返回空串', () => {
    expect(ambientLine('nope', 0)).toBe('')
    expect(ambientLine('toString', 0)).toBe('')
    expect(ambientLine('bamboo', NaN)).toBe('')
    expect(ambientLine('bamboo', -1)).toBe('')
    expect(ambientLines('nope')).toEqual([])
  })
})
