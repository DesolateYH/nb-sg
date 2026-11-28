import { describe, it, expect } from 'vitest'
import {
  LEGENDS, legendOf, legendLine, legendCount, isLegend, legendIds,
} from '../shared/rumor/legendTale'

describe('江湖传奇', () => {
  it('每段传奇字段齐全', () => {
    expect(LEGENDS.length).toBeGreaterThan(0)
    for (const l of LEGENDS) {
      expect(l.id.length).toBeGreaterThan(0)
      expect(l.title.length).toBeGreaterThan(0)
      expect(l.text.length).toBeGreaterThan(0)
      expect(l.minLevel).toBeGreaterThan(0)
    }
  })

  it('legendOf 按 id 取副本，未知给 null', () => {
    for (const l of LEGENDS) {
      const got = legendOf(l.id)!
      expect(got).toEqual(l)
      got.text = '污染'
      expect(legendOf(l.id)!.text).not.toBe('污染')
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(legendOf(bad)).toBeNull()
      expect(legendLine(bad)).toBe('')
      expect(isLegend(bad)).toBe(false)
    }
  })

  it('legendIds 列全部 id，legendCount 与名录一致', () => {
    expect(legendIds()).toContain(LEGENDS[0].id)
    expect(legendCount()).toBe(LEGENDS.length)
  })

  it('isLegend 只认真实 id', () => {
    expect(isLegend(LEGENDS[0].id)).toBe(true)
    expect(isLegend('nope')).toBe(false)
  })

  it('legendLine 含标题与文字', () => {
    const line = legendLine(LEGENDS[0].id)
    expect(line).toContain(LEGENDS[0].title)
    expect(line).toContain(LEGENDS[0].text)
  })
})
