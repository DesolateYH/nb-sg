import { describe, it, expect } from 'vitest'
import { AttemptLimiter } from '../server/infrastructure/attemptLimiter'
import { createClockDiscipline } from '../server/infrastructure/clockDiscipline'

function jumpClocks() {
  let wall = 1_000_000
  let mono = 100
  return {
    now: () => wall,
    monotonicNow: () => mono,
    advance: (dw: number, dm: number) => { wall += dw; mono += dm },
  }
}

describe('AttemptLimiter 与墙钟跳变守门联动', () => {
  it('+45 秒墙钟前跳不回充令牌桶，攻击者拿不到新一轮配额', () => {
    const c = jumpClocks()
    const l = new AttemptLimiter({
      burst: 1, perSec: 1, now: c.now, monotonicNow: c.monotonicNow,
    })
    expect(l.take('ip')).toBe(true)
    c.advance(45_000, 0) // 墙钟被校准了 45 秒，单调钟没动
    expect(l.take('ip')).toBe(false)
  })

  it('真实的 45 秒流逝照常回充，不误伤正常请求', () => {
    const c = jumpClocks()
    const l = new AttemptLimiter({
      burst: 1, perSec: 1, now: c.now, monotonicNow: c.monotonicNow,
    })
    expect(l.take('ip')).toBe(true)
    c.advance(45_000, 45_000)
    expect(l.take('ip')).toBe(true)
  })

  it('prune 也按跳变平移桶时刻，不把未满的桶提前清掉', () => {
    const c = jumpClocks()
    const l = new AttemptLimiter({
      burst: 2, perSec: 1, now: c.now, monotonicNow: c.monotonicNow,
    })
    expect(l.take('ip')).toBe(true)
    c.advance(45_000, 0)
    l.prune()
    expect(l.size).toBe(1)
  })

  it('坏墙钟仍被旧守门拒绝，联动不打开无限放行的口子', () => {
    const l = new AttemptLimiter({ burst: 1, perSec: 1, now: () => NaN })
    expect(l.take('ip')).toBe(false)
  })

  it('共享工厂：生产默认挂单调钟，注入假时钟的测试保持关闭', () => {
    expect(createClockDiscipline({}).armed).toBe(true)
    expect(createClockDiscipline({ now: () => 0 }).armed).toBe(false)
  })
})
