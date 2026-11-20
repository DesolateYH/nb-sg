import { describe, it, expect } from 'vitest'
import {
  STALL_BASE_FEE, STALL_FEE_PER_SLOT, STALL_FEE_PER_10MIN,
  stallFee, suggestAsk, minUndercut, isBetterAsk,
} from '../shared/stallTrade'

describe('stallTrade — 摆摊定价与摊位费', () => {
  it('charges base fee plus per-slot and per-10-minute fees', () => {
    expect(STALL_BASE_FEE).toBe(20)
    expect(STALL_FEE_PER_SLOT).toBe(3)
    expect(STALL_FEE_PER_10MIN).toBe(5)
    expect(stallFee(1, 1)).toBe(23) // 20 + 3 + 0
    expect(stallFee(4, 30)).toBe(47) // 20 + 12 + 15
    expect(stallFee(2, 10)).toBe(31) // 20 + 6 + 5
  })

  it('clamps slots and duration into legal demo ranges instead of trusting input', () => {
    // demo 自创：最多 12 格、120 分钟
    expect(stallFee(99, 999)).toBe(116) // 20 + 36 + 60
    expect(stallFee(0, 0)).toBe(23) // 夹到 1 格 / 1 分钟
    expect(stallFee(-5, -5)).toBe(23)
    expect(stallFee(NaN, Infinity)).toBe(23)
    expect(stallFee(1.5, 9.9)).toBe(23)
  })

  it('suggests an ask above NPC buyback but below NPC sell price', () => {
    // 金创药：回收 14 → 建议 18（< 货郎售价 30）
    expect(suggestAsk('jinchuangyao')).toBe(18)
    // 貂皮：回收 40 → 建议 52（货郎不卖，无上限）
    expect(suggestAsk('diaopi')).toBe(52)
    // 竹笋：回收 10 → 13
    expect(suggestAsk('zhusun')).toBe(13)
    // 铁剑：回收 50 → 65（< 货郎售价 120）
    expect(suggestAsk('tiejian')).toBe(65)
  })

  it('suggests null for unknown ids, prototype keys and non-string inputs', () => {
    expect(suggestAsk('not_a_real_item' as never)).toBeNull()
    expect(suggestAsk('__proto__' as never)).toBeNull()
    expect(suggestAsk('toString' as never)).toBeNull()
    expect(suggestAsk(undefined as never)).toBeNull()
  })

  it('computes the smallest legal undercut and rejects deals that cannot undercut', () => {
    expect(minUndercut(10)).toBe(9)
    expect(minUndercut(2)).toBe(1)
    expect(minUndercut(1)).toBeNull() // 不能压到 0 以下
    expect(minUndercut(0)).toBeNull()
    expect(minUndercut(NaN)).toBeNull()
    expect(isBetterAsk(9, 10)).toBe(true)
    expect(isBetterAsk(10, 10)).toBe(false)
    expect(isBetterAsk(11, 10)).toBe(false)
    expect(isBetterAsk(0, 10)).toBe(false)
    expect(isBetterAsk(NaN, 10)).toBe(false)
    expect(isBetterAsk(5, NaN)).toBe(false)
  })
})
