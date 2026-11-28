import { describe, it, expect } from 'vitest'
import {
  REPETITION_LIMIT, repeatPenalty, pickFresh, isTired, repetitionLine,
} from '../shared/dialogue/dialogueRepetition'

describe('重复台词抑制', () => {
  it('重复上限为正整数', () => {
    expect(Number.isInteger(REPETITION_LIMIT)).toBe(true)
    expect(REPETITION_LIMIT).toBeGreaterThan(0)
  })

  it('repeatPenalty 随重复次数增加并封顶 1', () => {
    expect(repeatPenalty(0)).toBe(0)
    expect(repeatPenalty(REPETITION_LIMIT)).toBe(1)
    expect(repeatPenalty(1000)).toBe(1)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(repeatPenalty(bad)).toBe(0)
    }
  })

  it('pickFresh 优先没用过的台词', () => {
    const lines = ['甲', '乙', '丙']
    expect(pickFresh(lines, [])).toBe('甲')
    expect(pickFresh(lines, ['甲'])).toBe('乙')
    expect(pickFresh(lines, ['甲', '乙'])).toBe('丙')
    expect(pickFresh(lines, ['甲', '乙', '丙'])).toBe('')
  })

  it('pickFresh 守门：坏输入给空串', () => {
    expect(pickFresh('not-array' as any, [])).toBe('')
    expect(pickFresh([], [])).toBe('')
    expect(pickFresh(['甲'], 'not-array' as any)).toBe('甲')
    expect(pickFresh([1, 2] as any, [])).toBe('')
  })

  it('isTired 只认达到上限', () => {
    expect(isTired(0)).toBe(false)
    expect(isTired(REPETITION_LIMIT)).toBe(true)
    expect(isTired(NaN)).toBe(false)
  })

  it('repetitionLine 给出提示', () => {
    expect(repetitionLine(0).length).toBeGreaterThan(0)
    expect(repetitionLine(REPETITION_LIMIT).length).toBeGreaterThan(0)
  })
})
