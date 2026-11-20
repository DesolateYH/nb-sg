import { describe, it, expect } from 'vitest'
import {
  fingerprint, offerDiff, isOfferChanged, type OfferChange,
} from '../shared/tradeFingerprint'
import type { TradeOffer } from '../shared/playerTradeFlow'

const O = (wuzhu: number, items: { itemId: string; count: number }[]): TradeOffer =>
  ({ wuzhu, items } as TradeOffer)

describe('tradeFingerprint — 交易内容指纹与诈骗比对', () => {
  it('produces a stable canonical fingerprint independent of item order', () => {
    const a = O(100, [
      { itemId: 'diaopi', count: 2 },
      { itemId: 'jinchuangyao', count: 3 },
    ])
    const b = O(100, [
      { itemId: 'jinchuangyao', count: 3 },
      { itemId: 'diaopi', count: 2 },
    ])
    expect(fingerprint(a)).toBe(fingerprint(b))
    expect(fingerprint(a)).toBe('w=100;i=diaopix2;i=jinchuangyaox3;')
    expect(fingerprint(O(0, []))).toBe('w=0;')
  })

  it('returns an empty diff for identical offers including reordered items', () => {
    const a = O(100, [
      { itemId: 'diaopi', count: 2 },
      { itemId: 'jinchuangyao', count: 3 },
    ])
    const b = O(100, [
      { itemId: 'jinchuangyao', count: 3 },
      { itemId: 'diaopi', count: 2 },
    ])
    expect(offerDiff(a, b)).toEqual([])
    expect(isOfferChanged(a, b)).toBe(false)
  })

  it('reports wuzhu changes, item adds, removals and count changes with readable text', () => {
    const before = O(100, [{ itemId: 'diaopi', count: 2 }])
    const after = O(80, [
      { itemId: 'diaopi', count: 5 },
      { itemId: 'jinchuangyao', count: 1 },
    ])
    expect(offerDiff(before, after)).toEqual([
      { kind: 'wuzhu', before: 100, after: 80, text: '五铢 100 → 80' },
      { kind: 'item-add', itemId: 'jinchuangyao', after: 1, text: '新增 金创药 ×1' },
      { kind: 'item-count', itemId: 'diaopi', before: 2, after: 5, text: '貂皮 2 → 5' },
    ] satisfies OfferChange[])
    expect(isOfferChanged(before, after)).toBe(true)
  })

  it('reports a removed item', () => {
    const before = O(50, [
      { itemId: 'diaopi', count: 2 },
      { itemId: 'xiaoducang', count: 4 },
    ])
    const after = O(50, [{ itemId: 'xiaoducang', count: 4 }])
    expect(offerDiff(before, after)).toEqual([
      { kind: 'item-remove', itemId: 'diaopi', before: 2, text: '移除 貂皮 ×2' },
    ])
  })

  it('normalizes malformed offers so bad entries cannot masquerade as a change', () => {
    const a = O(100, [
      { itemId: 'diaopi', count: 2 },
      { itemId: '__proto__', count: 9 },
      { itemId: 'unknown_item', count: 1 },
      { itemId: 'jinchuangyao', count: -3 },
    ])
    const b = O(100, [{ itemId: 'diaopi', count: 2 }])
    expect(offerDiff(a, b)).toEqual([])
    expect(isOfferChanged(a, b)).toBe(false)
  })
})
