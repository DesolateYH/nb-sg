import { describe, expect, it } from 'vitest'
import type { AttackSpec } from '../shared/classes'
import { cdTierOf } from '../shared/cdTier'

const single = (applies?: { id: 'zhuihun' | 'fuzu' | 'yishang'; duration: number; mag?: number }[]): AttackSpec =>
  ({ kind: 'targeted', range: 60, dmgMul: 1, dmgType: 'phys', applies }) as AttackSpec

describe('cdTier CD 档位（demo 自创）', () => {
  it('单体伤害 6 秒，带持续伤害 7 秒，带缚足 8 秒', () => {
    expect(cdTierOf(single())).toBe(6)
    expect(cdTierOf(single([{ id: 'zhuihun', duration: 9, mag: 20 }]))).toBe(7)
    expect(cdTierOf(single([{ id: 'fuzu', duration: 3, mag: 0.5 }]))).toBe(8)
  })

  it('群攻与线形 10 秒，己方治疗 8 秒，己方增益与阵法 12 秒，清除异常 20 秒', () => {
    expect(cdTierOf({ kind: 'line_aoe', range: 208, width: 76, dmgMul: 1.5, dmgType: 'magic' })).toBe(10)
    expect(cdTierOf({ kind: 'ally_heal', range: 208, heal: 31 })).toBe(8)
    expect(cdTierOf({ kind: 'ally_buff', range: 208, applies: [] })).toBe(12)
    expect(cdTierOf({ kind: 'arrow_field', range: 264, radius: 100, dmgMul: 0.7, dmgType: 'phys', interval: 1, duration: 10 })).toBe(12)
    expect(cdTierOf({ kind: 'dispel', radius: 200 })).toBe(20)
  })

  it('非法原型返回 null，不猜档位', () => {
    expect(cdTierOf({ kind: 'nope' } as never)).toBeNull()
  })
})
