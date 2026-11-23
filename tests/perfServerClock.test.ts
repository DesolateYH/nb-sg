import { describe, it, expect, vi, afterEach } from 'vitest'
import { ServerClock } from '../client/net/ServerClock'

afterEach(() => vi.restoreAllMocks())

describe('ServerClock 缓存最优 offset', () => {
  it('没有新样本时 now() 不重复 reduce', () => {
    const c = new ServerClock()
    c.push(100, 1000)
    const spy = vi.spyOn(Array.prototype, 'reduce')
    const a = c.now(1010)
    const b = c.now(1020)
    const d = c.now(1030)
    expect(spy).not.toHaveBeenCalled()
    expect(a).not.toBeNull()
    expect(b).toBe(1020 + (a! - 1010))
    expect(d).toBe(1030 + (a! - 1010))
  })

  it('新样本会更新最优 offset', () => {
    const c = new ServerClock()
    c.push(100, 1000)
    const first = c.now(1000)
    c.push(200, 1100)
    expect(c.now(1100)).not.toBe(first)
  })

  it('空窗口返回 null，清掉后可重新就绪', () => {
    const c = new ServerClock()
    expect(c.now(0)).toBeNull()
    c.push(1, 0)
    expect(c.ready).toBe(true)
    c.clear()
    expect(c.now(0)).toBeNull()
  })
})
