import { describe, it, expect } from 'vitest'
import { storyDayIndex } from '../shared/storyDayIndex'

const DAY = 86_400_000
const HOUR = 3_600_000

describe('storyDayIndex 天序号', () => {
  it('纪元零点为第 0 天，之后每过 24 小时加一', () => {
    expect(storyDayIndex(0, 0)).toBe(0)
    expect(storyDayIndex(3 * DAY + 1000, 0)).toBe(3)
  })

  it('按时区偏移折算：UTC 16:00 在东八区已是次日零点', () => {
    expect(storyDayIndex(16 * HOUR, 480)).toBe(1)
    expect(storyDayIndex(16 * HOUR - 1, 480)).toBe(0)
  })

  it('纪元之前向下取整，得负的天序号', () => {
    expect(storyDayIndex(-1, 0)).toBe(-1)
  })

  it('非有限的时间与偏移按 0 处理', () => {
    expect(storyDayIndex(Number.NaN, 0)).toBe(0)
    expect(storyDayIndex(5 * DAY, Number.NaN)).toBe(5)
  })
})
