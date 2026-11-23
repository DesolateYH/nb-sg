import { describe, it, expect } from 'vitest'
import { AttemptLimiter } from '../server/infrastructure/attemptLimiter'

describe('限流表的坏时钟守门', () => {
  it('时钟非有限时一律不放行，不让令牌变成 NaN 后无限放行', () => {
    const l = new AttemptLimiter({ burst: 5, perSec: 1, now: () => NaN })
    expect(l.take('a')).toBe(false)
    expect(l.take('b')).toBe(false)
    expect(l.size).toBe(0)
  })

  it('时钟恢复后照常放行', () => {
    let t: number = NaN
    const l = new AttemptLimiter({ burst: 2, perSec: 0, now: () => t })
    expect(l.take('a')).toBe(false)
    t = 1000
    expect(l.take('a')).toBe(true)
  })

  it('正常时钟下逐位不变', () => {
    const l = new AttemptLimiter({ burst: 2, perSec: 0, now: () => 1000 })
    expect(l.take('a')).toBe(true)
    expect(l.take('a')).toBe(true)
    expect(l.take('a')).toBe(false)
  })
})
