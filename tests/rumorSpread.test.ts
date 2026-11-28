import { describe, it, expect } from 'vitest'
import {
  SPREAD, spreadAt, spreadText, hopCount, spreadLine, spreadStages,
} from '../shared/rumor/rumorSpread'

describe('传闻扩散', () => {
  it('每条传闻有递进的三段说法', () => {
    expect(Object.keys(SPREAD).length).toBeGreaterThan(0)
    for (const id of Object.keys(SPREAD)) {
      const stages = spreadStages(id)
      expect(stages.length).toBe(3)
      for (const s of stages) expect(s.length).toBeGreaterThan(0)
    }
  })

  it('spreadAt 按跳数取说法，坏跳数退首段', () => {
    const id = Object.keys(SPREAD)[0]
    expect(spreadAt(id, 0)).toBe(SPREAD[id][0])
    expect(spreadAt(id, 2)).toBe(SPREAD[id][2])
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(spreadAt(id, bad)).toBe(SPREAD[id][0])
    }
  })

  it('hopCount 是跳数上限，未知给 0', () => {
    const id = Object.keys(SPREAD)[0]
    expect(hopCount(id)).toBe(SPREAD[id].length - 1)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(spreadAt(bad, 0)).toBe('')
      expect(spreadText(bad)).toBe('')
      expect(spreadLine(bad, 0)).toBe('')
      expect(hopCount(bad)).toBe(0)
    }
  })

  it('spreadText 拼全部说法，spreadLine 含跳数', () => {
    const id = Object.keys(SPREAD)[0]
    expect(spreadText(id)).toContain(SPREAD[id][0])
    expect(spreadLine(id, 1)).toContain(String(1))
  })
})
