import { describe, it, expect } from 'vitest'
import {
  WEATHER_IDS, WEATHER_SPELL_S, weatherAt, weatherName,
} from '../shared/weather'
import { TICK_RATE } from '../shared/constants'
import { trackFadeMul } from '../client/render/weather'

const tickOf = (sec: number) => Math.round(sec * TICK_RATE)

describe('weatherAt', () => {
  it('开服那一刻是晴 —— 新玩家第一眼该看到这张图正常的样子', () => {
    expect(weatherAt(0).id).toBe('clear')
    expect(weatherAt(0).strength).toBe(0)
  })

  it('是纯函数：同一个 tick 两次结果逐字相同', () => {
    for (const tick of [0, 137, 9999, 123456]) {
      expect(weatherAt(tick)).toEqual(weatherAt(tick))
    }
  })

  it('强度永远落在 0..1', () => {
    for (let tick = 0; tick < tickOf(WEATHER_SPELL_S * 12); tick += 7) {
      const w = weatherAt(tick)
      expect(w.strength, `tick ${tick}`).toBeGreaterThanOrEqual(0)
      expect(w.strength, `tick ${tick}`).toBeLessThanOrEqual(1)
    }
  })

  it('id 永远是表里那几个之一', () => {
    for (let tick = 0; tick < tickOf(WEATHER_SPELL_S * 12); tick += 13) {
      expect(WEATHER_IDS).toContain(weatherAt(tick).id)
    }
  })

  /**
   * 天气**必须渐入渐出**。硬切的话画面会在某一帧突然多出一场雨，
   * 而玩家什么都没做 —— 那读起来是渲染出错，不是天变了。
   */
  it('强度是连续的：相邻 tick 之间不会跳变', () => {
    let prev = weatherAt(0)
    for (let tick = 1; tick < tickOf(WEATHER_SPELL_S * 8); tick++) {
      const cur = weatherAt(tick)
      // 换不换 id 都一样：强度在相邻两帧之间不许跳。
      // 换场那一刻上一场必须已经退到几乎为零（一个 tick 的量级，肉眼看不出），
      // 不要求严格等于 0 —— 梯形包络在最后一个 tick 上还剩 1/(周期×RAMP)
      expect(Math.abs(cur.strength - prev.strength), `tick ${tick}`)
        .toBeLessThan(0.05)
      if (cur.id !== prev.id) {
        expect(prev.strength, `换到 ${cur.id} 时上一场没退干净`).toBeLessThan(0.02)
        expect(cur.strength, `换到 ${cur.id} 时新的一场不是从零起`).toBeLessThan(0.02)
      }
      prev = cur
    }
  })

  it('一场天气里强度先涨后落，中点最浓', () => {
    // 找一场不是晴的
    let start = 0
    while (weatherAt(tickOf(start + WEATHER_SPELL_S / 2)).id === 'clear'
      && start < WEATHER_SPELL_S * 20) start += WEATHER_SPELL_S
    const mid = weatherAt(tickOf(start + WEATHER_SPELL_S / 2))
    expect(mid.id).not.toBe('clear')
    expect(mid.strength).toBeGreaterThan(0.9)
    expect(weatherAt(tickOf(start + 1)).strength).toBeLessThan(mid.strength)
    expect(weatherAt(tickOf(start + WEATHER_SPELL_S - 1)).strength)
      .toBeLessThan(mid.strength)
  })

  it('晴天占的比重最大 —— 天天下雨的地方看着像另一个游戏', () => {
    let clear = 0
    let total = 0
    for (let tick = 0; tick < tickOf(WEATHER_SPELL_S * 60); tick += 20) {
      total++
      if (weatherAt(tick).id === 'clear') clear++
    }
    expect(clear / total).toBeGreaterThan(0.4)
  })

  it('几种天气都会轮到，不会永远只有一种', () => {
    const seen = new Set<string>()
    for (let tick = 0; tick < tickOf(WEATHER_SPELL_S * 60); tick += 20) {
      seen.add(weatherAt(tick).id)
    }
    expect(seen.size).toBe(WEATHER_IDS.length)
  })

  it('负的 tick 也不会算出负强度或未知 id —— tick 只增，但别让它崩', () => {
    const w = weatherAt(-500)
    expect(WEATHER_IDS).toContain(w.id)
    expect(w.strength).toBeGreaterThanOrEqual(0)
  })

  it('负的有限 tick 行为不变 —— -500 仍然落在原来那一场里', () => {
    expect(weatherAt(-500)).toEqual({ id: 'clear', strength: 0 })
  })

  it('非有限 tick 退化成晴天 —— 否则取模得到 NaN，id 会是 undefined', () => {
    expect(weatherAt(NaN)).toEqual({ id: 'clear', strength: 0 })
    expect(weatherAt(Infinity)).toEqual({ id: 'clear', strength: 0 })
    expect(weatherAt(-Infinity)).toEqual({ id: 'clear', strength: 0 })
  })
})

describe('weatherName', () => {
  it('每一种都有中文名，且两两不同', () => {
    const names = WEATHER_IDS.map(weatherName)
    expect(names.every((n) => n.length > 0)).toBe(true)
    expect(new Set(names).size).toBe(WEATHER_IDS.length)
  })

  it('未知 id 退化成晴名，不返回 undefined', () => {
    expect(weatherName('storm' as never)).toBe('晴')
    expect(weatherName(null as never)).toBe('晴')
    expect(weatherName(undefined as never)).toBe('晴')
  })

  it('原型键 id 退化成晴名 —— 不能把 Object.prototype 上的函数当天气名漏出去', () => {
    expect(weatherName('toString' as never)).toBe('晴')
    expect(weatherName('constructor' as never)).toBe('晴')
    expect(weatherName('__proto__' as never)).toBe('晴')
  })
})

describe('trackFadeMul —— 脚印的褪色倍率', () => {
  it('晴天与雾天不影响脚印，倍率恒为 1', () => {
    expect(trackFadeMul({ id: 'clear', strength: 1 })).toBe(1)
    expect(trackFadeMul({ id: 'fog', strength: 1 })).toBe(1)
  })

  it('雨天冲得最快，扬尘其次，且都随强度线性变陡', () => {
    expect(trackFadeMul({ id: 'rain', strength: 0 })).toBe(1)
    expect(trackFadeMul({ id: 'rain', strength: 1 })).toBeCloseTo(2.6, 5)
    expect(trackFadeMul({ id: 'dust', strength: 0 })).toBe(1)
    expect(trackFadeMul({ id: 'dust', strength: 1 })).toBeCloseTo(2.1, 5)
  })

  it('同样的强度下雨比扬尘冲得更快', () => {
    expect(trackFadeMul({ id: 'rain', strength: 0.6 }))
      .toBeGreaterThan(trackFadeMul({ id: 'dust', strength: 0.6 }))
  })

  it('非有限强度不当 NaN 漏进褪色 —— 坏强度按 1 处理', () => {
    expect(trackFadeMul({ id: 'rain', strength: NaN })).toBe(1)
    expect(trackFadeMul({ id: 'dust', strength: Infinity })).toBe(1)
    expect(trackFadeMul({ id: 'rain', strength: -Infinity })).toBe(1)
  })
})
