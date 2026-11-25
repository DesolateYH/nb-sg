/**
 * weatherVeil 健壮性专项（G10）。
 *
 * 色罩是纯表现，不进协议：两端从同一 tick 现算同一场天气。这里钉的是
 * 「遮蔽读数随天气单调」「坏输入不把 NaN 送进 Graphics」这类契约。
 */
import { describe, it, expect } from 'vitest'
import { veilCover, weatherVeil, wetVeil } from '../client/render/weather'
import type { Weather } from '../shared/weather'

const w = (id: Weather['id'], strength = 1): Weather => ({ id, strength })

describe('veilCover —— 镜头前的总遮蔽', () => {
  it('晴天为 0，扬尘最浓、细雨次之、起雾再次，两层叠加按独立层合成', () => {
    expect(veilCover(w('clear'))).toBe(0)
    const clear = 0
    const rain = veilCover(w('rain'))
    const fog = veilCover(w('fog'))
    const dust = veilCover(w('dust'))
    expect(rain).toBeGreaterThan(clear)
    expect(fog).toBeGreaterThan(clear)
    expect(dust).toBeGreaterThan(rain)
    expect(rain).toBeGreaterThan(fog)
    for (const v of [clear, rain, fog, dust]) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
    const sky = weatherVeil(w('rain')).alpha
    const ground = wetVeil(w('rain')).alpha
    expect(veilCover(w('rain'))).toBeCloseTo(1 - (1 - sky) * (1 - ground), 12)
  })

  it('遮蔽随强度单调，且同一场天气重复读数逐字相等', () => {
    let prev = -1
    for (const s of [0, 0.25, 0.5, 0.75, 1]) {
      const cur = veilCover(w('rain', s))
      expect(cur).toBeGreaterThanOrEqual(prev)
      prev = cur
      expect(cur).toBe(veilCover(w('rain', s)))
    }
  })
})
