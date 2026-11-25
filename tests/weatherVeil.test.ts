/**
 * weatherVeil 健壮性专项（G10）。
 *
 * 色罩是纯表现，不进协议：两端从同一 tick 现算同一场天气。这里钉的是
 * 「遮蔽读数随天气单调」「坏输入不把 NaN 送进 Graphics」这类契约。
 */
import { describe, it, expect } from 'vitest'
import {
  veilCover, weatherVeil, wetVeil, screenVeil,
  veilPercent, veilCaption, veilLegend, screenVeilCaption,
  auditVeilData, auditVeil,
} from '../client/render/weather'
import { weatherAt, weatherName, WEATHER_IDS, WEATHER_SPELL_S } from '../shared/weather'
import { TICK_RATE } from '../shared/constants'
import { dayTimeOf, skyOf, dayPhase } from '../client/render/sky'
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

describe('weatherVeil / veilCover —— 坏值守门', () => {
  it('null / undefined / 原型链 id 退化成晴罩，不抛 TypeError', () => {
    for (const bad of [null, undefined, 42, 'rain', { strength: 1 }] as unknown as Weather[]) {
      expect(() => weatherVeil(bad), `veil ${String(bad)}`).not.toThrow()
      expect(weatherVeil(bad)).toEqual({ color: 0x000000, alpha: 0 })
      expect(() => veilCover(bad), `cover ${String(bad)}`).not.toThrow()
      expect(veilCover(bad)).toBe(0)
    }
  })

  it('非有限与极端强度不产出 NaN，遮蔽封顶在 1', () => {
    for (const s of [NaN, Infinity, -Infinity, -1, 2, 1e308]) {
      const v = weatherVeil(w('rain', s))
      expect(Number.isFinite(v.color)).toBe(true)
      expect(Number.isFinite(v.alpha)).toBe(true)
      expect(v.alpha).toBeGreaterThanOrEqual(0)
      expect(v.alpha).toBeLessThanOrEqual(0.32)
      const c = veilCover(w('rain', s))
      expect(Number.isFinite(c)).toBe(true)
      expect(c).toBeGreaterThanOrEqual(0)
      expect(c).toBeLessThanOrEqual(1)
    }
  })
})

describe('screenVeil —— 天色与天气同 tick 现算（集成）', () => {
  it('坏 tick 与晴天共用正午晴罩，重复读数逐字确定', () => {
    for (const tick of [NaN, Infinity, -Infinity, -1, 0]) {
      const s = screenVeil(tick)
      expect(s).toEqual(screenVeil(tick))
      expect(Number.isFinite(s.color)).toBe(true)
      expect(s.alpha).toBeGreaterThanOrEqual(0)
      expect(s.alpha).toBeLessThanOrEqual(1)
    }
  })

  it('阴雨 tick 的天气分量与 weatherVeil(weatherAt(tick)) 一致，合成浓度不低于任一层', () => {
    const period = TICK_RATE * WEATHER_SPELL_S
    let found = -1
    for (let i = 0; i < period * 9; i += TICK_RATE) {
      const at = weatherAt(i)
      if (at.id === 'rain' && at.strength > 0.5) { found = i; break }
    }
    expect(found).toBeGreaterThanOrEqual(0)
    const tick = found
    const s = screenVeil(tick)
    const w = weatherAt(tick)
    const veil = weatherVeil(w)
    const sky = skyOf(dayTimeOf(tick))
    expect(s.skyAlpha).toBe(sky.alpha)
    expect(s.weatherAlpha).toBe(veil.alpha)
    expect(s.weatherCover).toBe(veilCover(w))
    expect(s.alpha).toBeCloseTo(1 - (1 - sky.alpha) * (1 - veil.alpha), 12)
    expect(s.alpha).toBeGreaterThanOrEqual(sky.alpha)
    expect(s.alpha).toBeGreaterThanOrEqual(veil.alpha)
  })
})

describe('veil 文案与图例 —— 派生呈现', () => {
  it('遮蔽百分比是 0..100 的整数，随强度单调', () => {
    expect(veilPercent(w('clear'))).toBe(0)
    let prev = -1
    for (const s of [0, 0.25, 0.5, 0.75, 1]) {
      const p = veilPercent(w('rain', s))
      expect(Number.isSafeInteger(p)).toBe(true)
      expect(p).toBeGreaterThanOrEqual(prev)
      expect(p).toBeLessThanOrEqual(100)
      prev = p
    }
  })

  it('单条文案点名天气与遮蔽，坏 id/坏对象退化成晴天文案不泄漏原型键', () => {
    const text = veilCaption(w('rain'))
    expect(text).toContain(weatherName('rain'))
    expect(text).toContain(`${veilPercent(w('rain'))}%`)
    const clear = veilCaption(w('clear'))
    expect(clear).toContain(weatherName('clear'))
    expect(clear).toContain('0%')
    for (const bad of [null, undefined, 'toString', '__proto__', 'storm'] as unknown as Weather[]) {
      expect(veilCaption(bad)).toBe(clear)
    }
  })

  it('图例按 WEATHER_IDS 顺序列四种天气，浓度递增且每次返回新数组', () => {
    const rows = veilLegend()
    expect(rows.map((r) => r.id)).toEqual([...WEATHER_IDS])
    expect(rows[0].cover).toBe(0)
    const byId = (id: Weather['id']) => rows.find((r) => r.id === id)!.cover
    // 湿地面那一层让细雨比起雾更遮蔽；扬尘两层都厚，最遮。
    expect(byId('dust')).toBeGreaterThan(byId('rain'))
    expect(byId('rain')).toBeGreaterThan(byId('fog'))
    expect(byId('fog')).toBeGreaterThan(byId('clear'))
    for (const r of rows) {
      expect(r.label).toBe(weatherName(r.id))
      expect(Number.isFinite(r.color)).toBe(true)
    }
    const again = veilLegend()
    expect(again).not.toBe(rows)
    rows[0].label = '改过'
    expect(veilLegend()[0].label).not.toBe('改过')
  })

  it('整屏文案同时说出时辰与天气，坏 tick 与晴天同读法且逐字确定', () => {
    const text = screenVeilCaption(0)
    expect(text).toContain(dayPhase(dayTimeOf(0)))
    expect(text).toContain(weatherName('clear'))
    for (const tick of [NaN, Infinity, -Infinity]) {
      expect(screenVeilCaption(tick)).toBe(text)
    }
  })
})

describe('veil 审计 —— R5 不变量与确定性', () => {
  it('真表零问题，报告四种天气确定且冻结', () => {
    expect(auditVeil().ok).toBe(true)
    const report = auditVeil()
    expect(report.problems).toEqual([])
    expect(report.ids).toBe(4)
    expect(report.deterministic).toBe(true)
    expect(report.frozen).toBe(true)
    expect(report).toEqual(auditVeil())
  })

  it('注入坏色罩表：缺键/非法色/负浓度都被抓出', () => {
    const bad = {
      clear: { color: 0x000000, alpha: 0 },
      rain: { color: NaN, alpha: -1 },
      fog: { color: 0xc8d2d6, alpha: 0 },
    }
    const problems = auditVeilData(bad)
    expect(problems.some((p) => p.includes('缺'))).toBe(true)
    expect(problems.some((p) => p.includes('色'))).toBe(true)
    expect(problems.some((p) => p.includes('浓度'))).toBe(true)
    expect(auditVeilData(null)).toEqual(['表非法'])
  })

  it('坏 id 的对象也退化晴罩，不把原型链名写进文案', () => {
    const bad = ['__proto__', 'toString', 'storm'] as unknown as Weather['id'][]
    for (const id of bad) {
      const badW = { id, strength: 1 } as Weather
      expect(weatherVeil(badW)).toEqual({ color: 0x000000, alpha: 0 })
      expect(veilPercent(badW)).toBe(0)
      expect(veilCaption(badW)).toBe(veilCaption(w('clear')))
    }
  })

  it('四种天气 × 五档强度的读数全有限、遮蔽封顶且逐字确定', () => {
    for (const id of WEATHER_IDS) {
      for (const s of [0, 0.25, 0.5, 0.75, 1]) {
        const w = { id, strength: s }
        const v = weatherVeil(w)
        expect(Number.isFinite(v.color)).toBe(true)
        expect(Number.isFinite(v.alpha)).toBe(true)
        expect(veilCover(w)).toBe(veilCover(w))
        expect(veilCover(w)).toBeGreaterThanOrEqual(0)
        expect(veilCover(w)).toBeLessThanOrEqual(1)
        expect(veilPercent(w)).toBe(Math.round(veilCover(w) * 100))
      }
    }
  })
})
