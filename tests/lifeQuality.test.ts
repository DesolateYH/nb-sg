import { describe, it, expect } from 'vitest'
import {
  QUALITIES, qualityOf, qualityValuePct, qualityValue,
  qualityByproductBonusPct, qualityLine,
} from '../shared/lifeQuality'

describe('加工品品质', () => {
  it('三档品质，名字固定', () => {
    expect(QUALITIES).toEqual(['普通', '优良', '精良'])
  })

  it('品质由种子确定；坏种子/超大种子退普通', () => {
    expect(qualityOf(42, 1, 0)).toBe(qualityOf(42, 1, 0))
    for (const bad of [NaN, Infinity, 1e308, -1e308] as any[]) {
      expect(qualityOf(bad, 1, 0)).toBe('普通')
    }
  })

  it('1..300 号种子能掷出全部三档', () => {
    const seen = new Set(Array.from({ length: 300 }, (_, i) => qualityOf(i + 1, 1, 0)))
    expect(seen).toEqual(new Set(QUALITIES))
  })

  it('专精与工具越好，同一批料越容易出高档', () => {
    let shifted = false
    for (let s = 1; s <= 1000 && !shifted; s++) {
      if (qualityOf(s, 1, 0) === '普通' && qualityOf(s, 10, 4) !== '普通') shifted = true
    }
    expect(shifted).toBe(true)
    // 坏专精/工具按最低算，不改变判定；越界的高值则夹到上限
    for (const bad of [NaN, -1, '3', null, undefined] as any[]) {
      expect(qualityOf(42, bad, bad)).toBe(qualityOf(42, 1, 0))
    }
    expect(qualityOf(42, 99, 99)).toBe(qualityOf(42, 10, 4))
  })

  it('品质价值是整数百分比，换算回五铢取整', () => {
    expect(qualityValuePct('普通')).toBe(100)
    expect(qualityValuePct('优良')).toBe(115)
    expect(qualityValuePct('精良')).toBe(135)
    expect(qualityValuePct('toString' as any)).toBe(100)
    expect(qualityValue(100, '普通')).toBe(100)
    expect(qualityValue(100, '优良')).toBe(115)
    expect(qualityValue(100, '精良')).toBe(135)
    expect(qualityValue(42, '精良')).toBe(57) // 56.7 四舍五入
    for (const bad of [NaN, Infinity, -1, '100', null] as any[]) {
      expect(qualityValue(bad, '精良')).toBe(0)
    }
  })

  it('品质给副产品几率的加成，坏品质为 0', () => {
    expect(qualityByproductBonusPct('普通')).toBe(0)
    expect(qualityByproductBonusPct('优良')).toBe(5)
    expect(qualityByproductBonusPct('精良')).toBe(10)
    expect(qualityByproductBonusPct('toString' as any)).toBe(0)
  })

  it('品质文案给玩家读，坏品质空串', () => {
    expect(qualityLine('精良')).toBe('精良（价值 +35%，副产品几率 +10%）')
    expect(qualityLine('普通')).toBe('普通（价值 +0%，副产品几率 +0%）')
    expect(qualityLine('toString' as any)).toBe('')
  })
})
