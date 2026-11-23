import { describe, it, expect } from 'vitest'
import { AttemptLimiter } from '../server/infrastructure/attemptLimiter'

describe('AttemptLimiter 的桶表上限', () => {
  it('桶表达到上限后拒绝新键，但既有键继续按自己的配额放行', () => {
    const l = new AttemptLimiter({ burst: 2, perSec: 0, now: () => 1000, maxBuckets: 2 })
    expect(l.take('a')).toBe(true)
    expect(l.take('b')).toBe(true)
    expect(l.take('c')).toBe(false)
    expect(l.size).toBe(2)
    // 既有桶还有一枚令牌；新键不该把它的配额挤掉
    expect(l.take('a')).toBe(true)
    expect(l.take('a')).toBe(false)
  })

  it('默认上限远高于正常规模，正常用例行为不变', () => {
    const l = new AttemptLimiter({ burst: 3, perSec: 1, now: () => 0 })
    for (const k of ['a', 'b', 'c']) expect(l.take(k)).toBe(true)
    expect(l.size).toBe(3)
  })

  it('prune 清掉回满桶后又能接纳新键', () => {
    let t = 0
    const l = new AttemptLimiter({ burst: 1, perSec: 1, now: () => t, maxBuckets: 1 })
    expect(l.take('a')).toBe(true)
    expect(l.take('b')).toBe(false)
    t = 2000
    l.prune()
    expect(l.size).toBe(0)
    expect(l.take('b')).toBe(true)
  })
})
