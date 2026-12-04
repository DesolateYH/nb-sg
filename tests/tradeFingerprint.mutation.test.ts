import { describe, expect, it } from 'vitest'
import { fingerprint, offerDiff } from '../shared/tradeFingerprint'
import type { TradeOffer } from '../shared/playerTradeFlow'

const R = (wuzhu: unknown, items: unknown): TradeOffer =>
  ({ wuzhu, items } as unknown as TradeOffer)

describe('交易指纹变异硬化（tradeFingerprint）', () => {
  it('非整数或超出安全整数的五铢按 0 计', () => {
    expect(fingerprint(R(1.5, []))).toBe('w=0;')
    expect(fingerprint(R(Number.MAX_SAFE_INTEGER + 2, []))).toBe('w=0;')
  })

  it('数量为 0、小数或 Infinity 的条目被丢弃', () => {
    const items = [
      { itemId: 'diaopi', count: 0 },
      { itemId: 'diaopi', count: 1.5 },
      { itemId: 'jinchuangyao', count: Number.POSITIVE_INFINITY },
    ]
    expect(fingerprint(R(100, items))).toBe('w=100;')
  })

  it('指纹中的物品按 id 升序排列，与输入顺序无关', () => {
    expect(fingerprint(R(0, [{ itemId: 'jinchuangyao', count: 3 }, { itemId: 'diaopi', count: 2 }])))
      .toBe('w=0;i=diaopix2;i=jinchuangyaox3;')
  })

  it('同一物品的重复条目合并计数，而不是覆盖', () => {
    expect(fingerprint(R(0, [{ itemId: 'diaopi', count: 2 }, { itemId: 'diaopi', count: 3 }])))
      .toBe('w=0;i=diaopix5;')
  })

  it('合并后超出安全整数时保留已合并的值，丢弃溢出的那一条', () => {
    const max = Number.MAX_SAFE_INTEGER
    expect(fingerprint(R(0, [{ itemId: 'diaopi', count: max }, { itemId: 'diaopi', count: max }])))
      .toBe(`w=0;i=diaopix${max};`)
  })

  it('原型链上的键（__proto__ / constructor / toString）不是物品', () => {
    const items = [
      { itemId: '__proto__', count: 9 },
      { itemId: 'constructor', count: 9 },
      { itemId: 'toString', count: 9 },
    ]
    expect(fingerprint(R(0, items))).toBe('w=0;')
  })

  it('非对象条目被跳过，非数组 items 整体视为空', () => {
    expect(fingerprint(R(100, [null, 'x', 5, { itemId: 'diaopi', count: 2 }])))
      .toBe('w=100;i=diaopix2;')
    expect(fingerprint(R(100, 5))).toBe('w=100;')
  })

  it('非对象的报价（null / undefined）归一化为空报价', () => {
    expect(fingerprint(null)).toBe('w=0;')
    expect(fingerprint(undefined)).toBe('w=0;')
  })

  it('五铢增加同样报告为变化', () => {
    expect(offerDiff(R(100, []), R(120, []))).toEqual([
      { kind: 'wuzhu', before: 100, after: 120, text: '五铢 100 → 120' },
    ])
  })

  it('数量完全相同时不报告任何变化', () => {
    expect(offerDiff(R(0, [{ itemId: 'diaopi', count: 2 }]), R(0, [{ itemId: 'diaopi', count: 2 }])))
      .toEqual([])
  })

  it('新增与移除同时出现时，先列新增再列移除', () => {
    expect(offerDiff(R(0, [{ itemId: 'diaopi', count: 2 }]), R(0, [{ itemId: 'jinchuangyao', count: 1 }])))
      .toEqual([
        { kind: 'item-add', itemId: 'jinchuangyao', after: 1, text: '新增 金创药 ×1' },
        { kind: 'item-remove', itemId: 'diaopi', before: 2, text: '移除 貂皮 ×2' },
      ])
  })
})
