import { describe, it, expect } from 'vitest'
import { ClockDiscipline, DEFAULT_FORWARD_THRESHOLD_MS } from '../server/infrastructure/clockDiscipline'

describe('ClockDiscipline 墙钟跳变识别', () => {
  it('首次采样建立基线，不报跳变', () => {
    let wall = 1_000_000
    let mono = 100
    const d = new ClockDiscipline({ now: () => wall, monotonicNow: () => mono })
    const s = d.sample()
    expect(s.kind).toBe('none')
    expect(s.wall).toBe(1_000_000)
    expect(s.shift).toBe(0)
  })

  it('墙钟 +1 天但单调钟只走 1 秒：识别为前跳，shift 抹掉多走的部分', () => {
    let wall = 1_000_000
    let mono = 100
    const d = new ClockDiscipline({ now: () => wall, monotonicNow: () => mono })
    d.sample()
    wall += 86_400_000
    mono += 1_000
    const s = d.sample()
    expect(s.kind).toBe('forward')
    expect(s.wall).toBe(87_400_000)
    expect(s.wallDelta).toBe(86_400_000)
    expect(s.monoDelta).toBe(1_000)
    expect(s.shift).toBe(86_400_000 - 1_000)
  })

  it('常见的 +45 秒 NTP 步进也要识别，阈值必须低于失活期限', () => {
    expect(DEFAULT_FORWARD_THRESHOLD_MS).toBeLessThan(30_000)
    let wall = 1_000_000
    let mono = 100
    const d = new ClockDiscipline({ now: () => wall, monotonicNow: () => mono })
    d.sample()
    wall += 45_000
    mono += 0
    const s = d.sample()
    expect(s.kind).toBe('forward')
    expect(s.shift).toBe(45_000)
  })

  it('事件阻塞两分钟但单调钟同步走过：不误报前跳', () => {
    let wall = 1_000_000
    let mono = 100
    const d = new ClockDiscipline({ now: () => wall, monotonicNow: () => mono })
    d.sample()
    wall += 120_000
    mono += 120_000
    expect(d.sample().kind).toBe('none')
  })

  it('没有单调源时不识别前跳，保持既有墙钟单点大跳语义', () => {
    let wall = 1_000_000
    const d = new ClockDiscipline({ now: () => wall })
    d.sample()
    wall += 86_400_000
    const s = d.sample()
    expect(s.kind).toBe('none')
    expect(s.shift).toBe(0)
    expect(d.armed).toBe(false)
  })

  it('墙钟回拨仍识别为 backward，shift 为负', () => {
    let wall = 1_000_000
    let mono = 100
    const d = new ClockDiscipline({ now: () => wall, monotonicNow: () => mono })
    d.sample()
    wall -= 300_000
    mono += 1_000
    const s = d.sample()
    expect(s.kind).toBe('backward')
    expect(s.shift).toBe(-300_000)
  })

  it('reset 后重新建立基线', () => {
    let wall = 1_000_000
    let mono = 100
    const d = new ClockDiscipline({ now: () => wall, monotonicNow: () => mono })
    d.sample()
    wall += 86_400_000
    d.reset()
    expect(d.sample().kind).toBe('none')
  })
})
