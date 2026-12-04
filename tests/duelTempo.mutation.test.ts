import { describe, expect, it } from 'vitest'
import { duelTempo } from '../client/ui/duelTempo'

describe('duelTempo — 变异硬化（阈值边界）', () => {
  it('双方都恰好降到 25% 血量时仍是决胜一击（阈值闭区间）', () => {
    expect(duelTempo(25, 100, 10, 100).phase).toBe('finisher')
  })

  it('落后恰好 15 个百分点（含浮点尾数）判为势均力敌，不读成落下风', () => {
    // 0.85 - 1 = -0.15000000000000002：容差之内，应仍是平局
    expect(duelTempo(85, 100, 100, 100).phase).toBe('even')
  })
})
