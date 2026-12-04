import { describe, it, expect } from 'vitest'
import { fightPeak } from '../shared/fightPeak'

describe('fightPeak 一段战斗的单次伤害峰值与均值', () => {
  it('没有伤害事件时全部为 0', () => {
    expect(fightPeak([])).toEqual({ hits: 0, peak: 0, avg: 0 })
  })

  it('只统计带正整数伤害的事件，击杀等其它字段不计入', () => {
    expect(fightPeak([{ damage: 10 }, { damage: 30 }, { kills: 1 }])).toEqual({
      hits: 2, peak: 30, avg: 20,
    })
  })

  it('均值向下取整', () => {
    expect(fightPeak([{ damage: 7 }, { damage: 8 }, { damage: 8 }]).avg).toBe(7)
  })

  it('坏条目（非对象、负数、小数、字符串）跳过', () => {
    expect(fightPeak([null, { damage: -5 }, { damage: 1.5 }, { damage: '9' }, { damage: 4 }])).toEqual({
      hits: 1, peak: 4, avg: 4,
    })
  })

  it('非数组输入为全 0；总伤害超出安全整数时整体退化为 0', () => {
    expect(fightPeak('nope')).toEqual({ hits: 0, peak: 0, avg: 0 })
    const big = Number.MAX_SAFE_INTEGER
    expect(fightPeak([{ damage: big }, { damage: big }])).toEqual({ hits: 0, peak: 0, avg: 0 })
  })
})
