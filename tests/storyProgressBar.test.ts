import { describe, it, expect } from 'vitest'
import { storyProgressBar } from '../shared/storyProgressBar'

describe('storyProgressBar 主线目标进度条', () => {
  it('默认 5 格：0 格填满为空，满了全填', () => {
    expect(storyProgressBar(0, 5)).toBe('□□□□□')
    expect(storyProgressBar(2, 5)).toBe('■■□□□')
    expect(storyProgressBar(5, 5)).toBe('■■■■■')
  })

  it('向下取整：没到的一格不提前点亮', () => {
    expect(storyProgressBar(4, 5)).toBe('■■■■□')
    expect(storyProgressBar(1, 3, 10)).toBe('■■■□□□□□□□')
  })

  it('超出需求的数量夹到满格，负数与非有限数按 0', () => {
    expect(storyProgressBar(9, 5)).toBe('■■■■■')
    expect(storyProgressBar(-1, 5)).toBe('□□□□□')
    expect(storyProgressBar(Number.NaN, 5)).toBe('□□□□□')
  })

  it('需求数非法或格数非法时的安全回落', () => {
    expect(storyProgressBar(3, 0)).toBe('□□□□□')
    expect(storyProgressBar(3, Number.POSITIVE_INFINITY)).toBe('□□□□□')
    expect(storyProgressBar(2, 5, 0)).toBe('■■□□□')
  })
})
