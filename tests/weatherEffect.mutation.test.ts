import { describe, expect, it } from 'vitest'
import { WEATHER_EFFECT, weatherEffectAt } from '../shared/weatherEffect'
import { WEATHER_SPELL_S, weatherAt } from '../shared/weather'
import { TICK_RATE } from '../shared/constants'

const PERIOD = TICK_RATE * WEATHER_SPELL_S
/** 第 i 场（0 起）的中点 tick：强度满、天气确定 */
const mid = (i: number): number => i * PERIOD + PERIOD / 2

describe('天气效果变异硬化（weatherEffect）', () => {
  it('每种天气的满强度数值被钉住（雨 0.85/1.05、雾 0.95/1、尘 0.9/1.02）', () => {
    expect(WEATHER_EFFECT.clear).toEqual({ moveMul: 1, dmgTakenMul: 1 })
    expect(WEATHER_EFFECT.rain).toEqual({ moveMul: 0.85, dmgTakenMul: 1.05 })
    expect(WEATHER_EFFECT.fog).toEqual({ moveMul: 0.95, dmgTakenMul: 1 })
    expect(WEATHER_EFFECT.dust).toEqual({ moveMul: 0.9, dmgTakenMul: 1.02 })
  })

  it('满强度时等于表里的值：第 1 场雨、第 3 场雾、第 5 场尘', () => {
    const rain = weatherEffectAt(mid(1))
    expect(rain.moveMul).toBeCloseTo(0.85, 12)
    expect(rain.dmgTakenMul).toBeCloseTo(1.05, 12)
    const fog = weatherEffectAt(mid(3))
    expect(fog.moveMul).toBeCloseTo(0.95, 12)
    expect(fog.dmgTakenMul).toBeCloseTo(1, 12)
    const dust = weatherEffectAt(mid(5))
    expect(dust.moveMul).toBeCloseTo(0.9, 12)
    expect(dust.dmgTakenMul).toBeCloseTo(1.02, 12)
  })

  it('晴天中点无论如何都是 1 与 1', () => {
    expect(weatherEffectAt(mid(0))).toEqual({ moveMul: 1, dmgTakenMul: 1 })
  })

  it('渐入到一半（强度 0.5）时效果恰为中性与满值的中点', () => {
    const tick = PERIOD + Math.round(PERIOD * 0.11)
    expect(weatherAt(tick).strength).toBeCloseTo(0.5, 6)
    const e = weatherEffectAt(tick)
    expect(e.moveMul).toBeCloseTo(1 + (0.85 - 1) * 0.5, 6)
    expect(e.dmgTakenMul).toBeCloseTo(1 + (1.05 - 1) * 0.5, 6)
  })

  it('非有限 tick 按晴天处理，倍率恰为 1', () => {
    expect(weatherEffectAt(Number.NaN)).toEqual({ moveMul: 1, dmgTakenMul: 1 })
    expect(weatherEffectAt(Number.POSITIVE_INFINITY)).toEqual({ moveMul: 1, dmgTakenMul: 1 })
  })
})
