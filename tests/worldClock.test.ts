import { describe, it, expect } from 'vitest'
import {
  PROVINCE_TZ, localHourAt, dayWindow, dayPhaseAt,
} from '../shared/world/worldClock'
import { TICK_RATE, DAY_LENGTH_S } from '../shared/constants'

const DAY_TICKS = DAY_LENGTH_S * TICK_RATE

describe('worldClock — 九域时差与晨昏地基', () => {
  it('时差从格栅列号现算：东边早两小时，西边晚两小时，中州为零', () => {
    expect(Object.keys(PROVINCE_TZ)).toHaveLength(9)
    expect(PROVINCE_TZ.zhongzhou).toBe(0)
    expect(PROVINCE_TZ.donghai).toBe(2)
    expect(PROVINCE_TZ.donglai).toBe(2)
    expect(PROVINCE_TZ.xichui).toBe(-2)
    expect(PROVINCE_TZ.beimo).toBe(-2)
    expect(Object.values(PROVINCE_TZ).reduce((a, b) => a + b, 0)).toBe(0)
  })

  it('tick 轴 8 分钟 = 全域 24 小时，四分之一天是 06:00', () => {
    expect(localHourAt(0, 'zhongzhou')).toBe(0)
    expect(localHourAt(DAY_TICKS / 4, 'zhongzhou')).toBe(6)
    expect(localHourAt(DAY_TICKS / 2, 'zhongzhou')).toBe(12)
    expect(localHourAt(DAY_TICKS * 3 / 4, 'zhongzhou')).toBe(18)
    expect(localHourAt(DAY_TICKS, 'zhongzhou')).toBe(0)
  })

  it('同一 tick 的域时差真实生效，跨午夜回绕到 0..24', () => {
    expect(localHourAt(DAY_TICKS / 4, 'donghai')).toBe(8)
    expect(localHourAt(DAY_TICKS / 4, 'xichui')).toBe(4)
    expect(localHourAt(0, 'donglai')).toBe(2)
    expect(localHourAt(0, 'xichui')).toBe(22)
  })

  it('晨昏窗口按纬度带分：北漠昼短、中州居中、南疆昼长', () => {
    expect(dayWindow('beimo')).toEqual({ sunrise: 7, sunset: 17, dayHours: 10 })
    expect(dayWindow('zhongzhou')).toEqual({ sunrise: 6, sunset: 18, dayHours: 12 })
    expect(dayWindow('nanjiang')).toEqual({ sunrise: 5, sunset: 19, dayHours: 14 })
  })

  it('相位把时区与晨昏合成：日出/日落各占一小时，午夜为夜', () => {
    expect(dayPhaseAt(DAY_TICKS / 4, 'zhongzhou')).toMatchObject({
      hour: 6, isDay: true, phase: 'dawn',
    })
    expect(dayPhaseAt(DAY_TICKS / 2, 'zhongzhou')).toMatchObject({
      hour: 12, isDay: true, phase: 'day',
    })
    expect(dayPhaseAt(DAY_TICKS * 3 / 4, 'zhongzhou')).toMatchObject({
      hour: 18, isDay: true, phase: 'dusk',
    })
    expect(dayPhaseAt(0, 'zhongzhou')).toMatchObject({ hour: 0, isDay: false, phase: 'night' })
    expect(dayPhaseAt(DAY_TICKS / 4, 'donghai')?.phase).toBe('day')
  })

  it('未知域与坏 tick 返回 null，不产出一个假时钟', () => {
    expect(localHourAt(0, 'nope')).toBeNull()
    expect(localHourAt(0, '__proto__')).toBeNull()
    expect(dayWindow('toString' as never)).toBeNull()
    expect(dayPhaseAt(0, 'nope')).toBeNull()
    expect(localHourAt(NaN, 'zhongzhou')).toBeNull()
    expect(localHourAt(-1, 'zhongzhou')).toBeNull()
    expect(dayPhaseAt(Infinity, 'zhongzhou')).toBeNull()
  })
})
