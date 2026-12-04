import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import {
  CLEAR_WEATHER, WEATHER_SPELL_S, rampEase, weatherAt, weatherName,
} from '../shared/weather'

const PERIOD = TICK_RATE * WEATHER_SPELL_S
const CYCLE_LEN = 9

describe('天气变异硬化（weather）', () => {
  it('一场天气 150 秒，一轮 9 场（晴雨晴雾晴尘晴雨晴）', () => {
    expect(WEATHER_SPELL_S).toBe(150)
    const ids = Array.from({ length: CYCLE_LEN }, (_, i) => weatherAt(i * PERIOD + PERIOD / 2).id)
    expect(ids).toEqual(['clear', 'rain', 'clear', 'fog', 'clear', 'dust', 'clear', 'rain', 'clear'])
  })

  it('场与场之间按整数秒边界切换：差一个 tick 仍在上一场', () => {
    expect(weatherAt(PERIOD - 1).id).toBe('clear')
    expect(weatherAt(PERIOD).id).toBe('rain')
    expect(weatherAt(PERIOD).strength).toBe(0)
  })

  it('渐入斜率：开场 11% 处强度恰为 0.5（渐入时长 22%）', () => {
    expect(weatherAt(PERIOD + Math.round(PERIOD * 0.11)).strength).toBeCloseTo(0.5, 6)
  })

  it('一场中点强度恰为 1（平台段），晴天强度恒为 0', () => {
    expect(weatherAt(PERIOD + PERIOD / 2).strength).toBe(1)
    expect(weatherAt(PERIOD / 2).strength).toBe(0)
    expect(weatherAt(PERIOD / 2)).toEqual({ id: 'clear', strength: 0 })
  })

  it('一轮结束后回到第一场（取模绕回，周期是 9 场不是 10 场）', () => {
    expect(weatherAt(CYCLE_LEN * PERIOD + PERIOD / 2)).toEqual({ id: 'clear', strength: 0 })
    expect(weatherAt(CYCLE_LEN * PERIOD + PERIOD + PERIOD / 2).id).toBe('rain')
  })

  it('负 tick 按周期取模回到正确的场次', () => {
    expect(weatherAt(-PERIOD * CYCLE_LEN + PERIOD + PERIOD / 2).id).toBe('rain')
  })

  it('缓动多项式：0.25 处为 0.1035…、0.5 处为 0.5、两端钉在 0/1，越界夹紧', () => {
    expect(rampEase(0.25)).toBeCloseTo(0.103515625, 9)
    expect(rampEase(0.5)).toBeCloseTo(0.5, 12)
    expect(rampEase(0)).toBe(0)
    expect(rampEase(1)).toBe(1)
    expect(rampEase(2)).toBe(1)
    expect(rampEase(-2)).toBe(0)
    expect(rampEase(Number.NaN)).toBe(0)
  })

  it('非有限 tick 直接返回晴天（取模会得到 NaN，id 变 undefined）', () => {
    expect(weatherAt(Number.NaN)).toEqual({ id: 'clear', strength: 0 })
    expect(weatherAt(Number.POSITIVE_INFINITY)).toEqual({ id: 'clear', strength: 0 })
    expect(weatherAt(Number.NEGATIVE_INFINITY)).toEqual({ id: 'clear', strength: 0 })
  })

  it('晴天返回的是冻结的同一个常量对象', () => {
    expect(Object.isFrozen(CLEAR_WEATHER)).toBe(true)
    expect(weatherAt(0)).toBe(CLEAR_WEATHER)
  })

  it('天气中文名的字面值被钉住', () => {
    expect(weatherName('clear')).toBe('晴')
    expect(weatherName('rain')).toBe('细雨')
    expect(weatherName('fog')).toBe('起雾')
    expect(weatherName('dust')).toBe('扬尘')
  })

  it('天气名只认自有键：原型链键退化成晴', () => {
    expect(weatherName('toString' as never)).toBe('晴')
    expect(weatherName('__proto__' as never)).toBe('晴')
  })
})
