import { describe, it, expect } from 'vitest'
import { clipTip } from '../client/ui/tipCopyClip'

describe('clipTip（提示文案按字数截断）', () => {
  it('不超过上限时原样返回', () => {
    expect(clipTip('村口风声', 10)).toBe('村口风声')
    expect(clipTip('abcde', 5)).toBe('abcde')
  })

  it('超过上限时保留前 max-1 个字符并加省略号，总长不超过 max', () => {
    expect(clipTip('村口风声去村北', 5)).toBe('村口风声…')
    expect(clipTip('村口风声去村北', 5).length).toBeLessThanOrEqual(5)
  })

  it('上限为 1 时只剩省略号', () => {
    expect(clipTip('abcdef', 1)).toBe('…')
  })

  it('按码点截，不会把代理对（emoji）劈成两半', () => {
    expect(clipTip('😀😀😀', 2)).toBe('😀…')
  })

  it('非字符串、非有限或小于 1 的上限返回空串', () => {
    expect(clipTip(null as unknown as string, 5)).toBe('')
    expect(clipTip('abc', 0)).toBe('')
    expect(clipTip('abc', NaN)).toBe('')
    expect(clipTip('abc', Infinity)).toBe('')
  })
})
