import { describe, expect, it } from 'vitest'
import { queueWaitLine } from '../shared/arenaQueueHint'

describe('arena queue wait line (demo-created tolerance wording)', () => {
  it('shows the current tolerance while still widening', () => {
    expect(queueWaitLine(0)).toBe('已等待 0 秒，匹配范围 ±100 分')
    expect(queueWaitLine(10)).toBe('已等待 10 秒，匹配范围 ±300 分')
    expect(queueWaitLine(24)).toBe('已等待 24 秒，匹配范围 ±580 分')
  })

  it('reports the cap once the tolerance reaches it', () => {
    expect(queueWaitLine(25)).toBe('已等待 25 秒，匹配范围已到上限 ±600 分')
    expect(queueWaitLine(90)).toBe('已等待 90 秒，匹配范围已到上限 ±600 分')
  })

  it('floors fractional seconds and clamps negative waits to zero', () => {
    expect(queueWaitLine(12.9)).toBe('已等待 12 秒，匹配范围 ±340 分')
    expect(queueWaitLine(-5)).toBe('已等待 0 秒，匹配范围 ±100 分')
  })

  it('non-finite waits give an empty line', () => {
    expect(queueWaitLine(NaN)).toBe('')
    expect(queueWaitLine(Infinity)).toBe('')
  })
})
