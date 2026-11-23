import { describe, it, expect } from 'vitest'
import { ServerClock } from '../client/net/ServerClock'

describe('ServerClock 样本窗口裁剪', () => {
  it('本地时刻非单调时，窗口外的旧样本也不会被漏掉', () => {
    const clock = new ServerClock()
    // 第二条样本的 localNow 比第一条早（页面恢复 / 注入时钟时的回拨）
    clock.push(1, 2000)
    clock.push(2, 1000)
    expect(clock.sampleCount).toBe(2)
    // 两秒窗口的裁短线是 1500；第二条 at=1000 已经过期
    // 旧口径只看 samples[0].at（=2000）就跳过过滤，把陈旧偏移留在 best 里
    expect(clock.now(3500)).toBe(1550)
    expect(clock.sampleCount).toBe(1)
  })

  it('正常单调时刻下，窗口裁剪与原来逐位一致', () => {
    const clock = new ServerClock()
    clock.push(1, 1000)
    clock.push(2, 1100)
    expect(clock.now(3100)).toBe(2100)
    expect(clock.sampleCount).toBe(1)
  })
})
