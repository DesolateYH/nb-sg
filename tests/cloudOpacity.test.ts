import { describe, it, expect } from 'vitest'
import { Ambient, cloudOpacity } from '../client/render/ambient'
import type { Weather } from '../shared/weather'

const w = (id: Weather['id'], strength = 1): Weather => ({ id, strength })

describe('cloudOpacity — 云影随天气淡出（demo 自创）', () => {
  it('晴天云影清楚，雨天几乎并进阴天，雾天也淡', () => {
    expect(cloudOpacity(w('clear'))).toBe(1)
    expect(cloudOpacity(w('rain'))).toBeLessThan(0.4)
    expect(cloudOpacity(w('fog'))).toBeLessThan(0.6)
    expect(cloudOpacity(w('dust'))).toBeLessThan(1)
    expect(cloudOpacity(w('dust'))).toBeGreaterThan(cloudOpacity(w('rain')))
  })

  it('强度越大越淡，但永远落在 0..1', () => {
    expect(cloudOpacity(w('rain', 0.5))).toBeGreaterThan(cloudOpacity(w('rain', 1)))
    for (const id of ['clear', 'rain', 'fog', 'dust'] as const) {
      for (const s of [-1, 0, 0.5, 1, 2]) {
        const v = cloudOpacity(w(id, s))
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })

  it('未知天气与非有限强度退化成晴天云影，不抛错不产出 NaN', () => {
    expect(cloudOpacity(w('storm' as never))).toBe(1)
    expect(cloudOpacity(w('toString' as never))).toBe(1)
    expect(cloudOpacity(w('rain', NaN))).toBe(1)
    expect(cloudOpacity(w('rain', Infinity))).toBe(1)
  })
})

/** 记录云影层的 fillStyle alpha */
function cloudPad() {
  const alphas: number[] = []
  const g = {
    clear: () => {},
    fillStyle: (_c: number, a: number) => { alphas.push(a) },
    fillEllipse: () => {},
  }
  return { g, alphas }
}

function drawCloudAlphas(weather?: Weather): number[] {
  const cloud = cloudPad()
  const mote = cloudPad()
  const amb = new Ambient(cloud.g as never, mote.g as never, 1000, 1000)
  amb.update(16, 1000, 1000, weather)
  return cloud.alphas
}

describe('Ambient 的云影浓度', () => {
  it('传雨天时云影比晴天淡得多', () => {
    const clear = drawCloudAlphas(w('clear'))
    const rain = drawCloudAlphas(w('rain'))
    expect(clear.length).toBeGreaterThan(0)
    expect(rain.length).toBe(clear.length)
    expect(rain[0]).toBeLessThan(clear[0])
    expect(rain.every((a) => Number.isFinite(a) && a >= 0 && a <= 1)).toBe(true)
  })

  it('不传天气时仍是原来的浓度，既有画法不变', () => {
    expect(drawCloudAlphas()[0]).toBeCloseTo(0.06, 9)
  })
})
