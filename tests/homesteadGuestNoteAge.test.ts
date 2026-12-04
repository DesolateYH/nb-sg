import { describe, expect, it } from 'vitest'
import { guestNoteAgeLabel } from '../shared/homestead/guestNoteAge'

describe('guestNoteAgeLabel 留言的日龄文案', () => {
  it('同一天是今日，前一天是昨日', () => {
    expect(guestNoteAgeLabel(100, 100)).toBe('今日')
    expect(guestNoteAgeLabel(99, 100)).toBe('昨日')
  })

  it('更早的留言报出相隔天数', () => {
    expect(guestNoteAgeLabel(95, 100)).toBe('5 日前')
    expect(guestNoteAgeLabel(0, 365)).toBe('365 日前')
  })

  it('未来日期、非整数或非有限的日序号给空串', () => {
    expect(guestNoteAgeLabel(101, 100)).toBe('')
    expect(guestNoteAgeLabel(9.5, 100)).toBe('')
    expect(guestNoteAgeLabel(90, 100.5)).toBe('')
    expect(guestNoteAgeLabel(Number.NaN, 100)).toBe('')
    expect(guestNoteAgeLabel(90, Number.POSITIVE_INFINITY)).toBe('')
    expect(guestNoteAgeLabel(undefined as unknown as number, 100)).toBe('')
  })

  it('超出安全整数的日序号给空串，不做差', () => {
    expect(guestNoteAgeLabel(Number.MAX_SAFE_INTEGER + 2, Number.MAX_SAFE_INTEGER + 2)).toBe('')
    expect(guestNoteAgeLabel(1, Number.MAX_SAFE_INTEGER + 2)).toBe('')
  })
})
