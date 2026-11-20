import { describe, expect, it } from 'vitest'
import { DUEL_LEAD, duelTempo } from '../client/ui/duelTempo'

describe('duelTempo 切磋回合节奏', () => {
  it('血量相当读作势均力敌', () => {
    const t = duelTempo(100, 100, 100, 100)
    expect(t.phase).toBe('even')
    expect(t.label).toBe('势均力敌')
  })

  it('领先超过阈值读作占上风', () => {
    const t = duelTempo(100, 100, 100 - DUEL_LEAD * 100 - 1, 100)
    expect(t.phase).toBe('ahead')
    expect(t.label).toBe('占上风')
  })

  it('落后超过阈值读作落下风', () => {
    const t = duelTempo(100 - DUEL_LEAD * 100 - 1, 100, 100, 100)
    expect(t.phase).toBe('behind')
    expect(t.label).toBe('落下风')
  })

  it('阈值边界上仍算势均力敌', () => {
    const foeHp = 100 * (1 - DUEL_LEAD)
    expect(duelTempo(100, 100, foeHp, 100).phase).toBe('even')
  })

  it('双方都残血时读作决胜一击，压过领先/落后', () => {
    const t = duelTempo(1, 100, 20, 100)
    expect(t.phase).toBe('finisher')
    expect(t.label).toBe('决胜一击')
  })

  it('切磋最低 1 血不会被判成结束', () => {
    expect(duelTempo(1, 100, 1, 100).phase).toBe('finisher')
  })

  it('坏血量与非法上限退化为无节奏读数', () => {
    const idle = { phase: 'idle', label: '', color: 0 }
    expect(duelTempo(NaN, 100, 100, 100)).toEqual(idle)
    expect(duelTempo(50, 0, 100, 100)).toEqual(idle)
    expect(duelTempo(50, 100, Infinity, 100)).toEqual(idle)
  })

  it('颜色是 24 位色号', () => {
    for (const phase of ['even', 'ahead', 'behind', 'finisher'] as const) {
      const t = duelTempo(
        phase === 'behind' ? 50 : phase === 'finisher' ? 1 : 100,
        100,
        phase === 'ahead' ? 50 : phase === 'finisher' ? 1 : 100,
        100,
      )
      expect(t.color).toBeGreaterThan(0)
      expect(t.color).toBeLessThanOrEqual(0xffffff)
    }
  })
})
