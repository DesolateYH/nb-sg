import { describe, it, expect } from 'vitest'
import { MAP_W, PLAYER_R } from '../shared/constants'
import { SKILL_BAR_BOTTOM } from '../client/ui/hudLayout'
import {
  BANNER_MS, EDGE_NOTICE_COOLDOWN_MS, EdgeWatch, HOLD_MS, ZoneWatch,
  atMapEdge, bannerAlpha, bannerY, zoneTitle,
} from '../client/ui/zoneBanner'

describe('ZoneWatch', () => {
  it('进游戏先报一次自己在哪一带 —— 第一次进来的人最需要这条', () => {
    const w = new ZoneWatch()
    expect(w.step('bamboo', HOLD_MS)).toBe('bamboo')
  })

  it('待着不动不重复报', () => {
    const w = new ZoneWatch()
    w.step('bamboo', HOLD_MS)
    expect(w.step('bamboo', 5000)).toBeNull()
  })

  it('跨过去要站住一会儿才报 —— 地带边界是不规则的，'
    + '沿着边界走会一帧内外一帧内里，秒报的话提示会连成一片', () => {
    const w = new ZoneWatch()
    w.step('bamboo', HOLD_MS)
    expect(w.step('creek', HOLD_MS - 1)).toBeNull()
    expect(w.step('creek', 1)).toBe('creek')
  })

  it('没站住就退回去，等于没跨过 —— 不报，而且回来时也不该补一条', () => {
    const w = new ZoneWatch()
    w.step('bamboo', HOLD_MS)
    expect(w.step('creek', HOLD_MS - 10)).toBeNull()
    expect(w.step('bamboo', 10)).toBeNull()
    expect(w.step('bamboo', 5000)).toBeNull()
  })

  it('连跨两带各报一次', () => {
    const w = new ZoneWatch()
    w.step('bamboo', HOLD_MS)
    expect(w.step('creek', HOLD_MS)).toBe('creek')
    expect(w.step('ruins', HOLD_MS)).toBe('ruins')
  })
})

describe('zoneTitle', () => {
  it('三带各有名字与环位', () => {
    expect(zoneTitle('bamboo').name).toContain('竹林')
    expect(zoneTitle('creek').name).toContain('溪谷')
    expect(zoneTitle('ruins').name).toContain('古迹')
  })

  it('副题说清「这一带的怪多强」—— 分环的意义就是难度递增', () => {
    for (const t of ['bamboo', 'creek', 'ruins'] as const) {
      expect(zoneTitle(t).sub.length).toBeGreaterThan(0)
    }
  })
})

describe('atMapEdge', () => {
  it('贴在墙根上算', () => {
    expect(atMapEdge(PLAYER_R, 1200)).toBe(true)
    expect(atMapEdge(MAP_W - PLAYER_R, 1200)).toBe(true)
  })

  it('离一个身位就不算 —— 判太宽的话在外环走两步就弹一条提示', () => {
    expect(atMapEdge(PLAYER_R + 40, 1200)).toBe(false)
    expect(atMapEdge(1200, 1200)).toBe(false)
  })
})

describe('EdgeWatch', () => {
  it('撞上去报一条', () => {
    expect(new EdgeWatch().step(true, 16)).toBe(true)
  })

  it('贴着墙走不刷屏 —— 冷却内只报一条', () => {
    const w = new EdgeWatch()
    w.step(true, 16)
    expect(w.step(true, EDGE_NOTICE_COOLDOWN_MS - 100)).toBe(false)
  })

  it('冷却过了再撞才会再报', () => {
    const w = new EdgeWatch()
    w.step(true, 16)
    w.step(false, EDGE_NOTICE_COOLDOWN_MS)
    expect(w.step(true, 16)).toBe(true)
  })

  it('没撞就不报', () => {
    expect(new EdgeWatch().step(false, 16)).toBe(false)
  })
})

describe('bannerY', () => {
  it('不压角色 —— 角色永远在屏幕中心附近，那是唯一不能放东西的地方', () => {
    expect(bannerY(633)).toBeGreaterThan(633 / 2 + 60)
  })

  it('不压系统提示 —— 提示从 y=90 起往下排', () => {
    expect(bannerY(633)).toBeGreaterThan(170)
  })

  it('不压技能栏', () => {
    // 副题在主标题下面 26 px，整块都要在技能栏之上
    expect(bannerY(633) + 26).toBeLessThan(633 - SKILL_BAR_BOTTOM - 52)
  })

  it('矮窗口有下界兜底，不会算成负数飞出屏幕', () => {
    expect(bannerY(200)).toBeGreaterThan(0)
  })

  it('底部占得越多，横幅让得越高 —— 触屏上技能按钮会换到三四行，'
    + '用桌面那个默认值的话横幅正好压在第三行上', () => {
    expect(bannerY(844, 320)).toBeLessThan(bannerY(844))
  })
})

describe('bannerAlpha', () => {
  it('两头淡进淡出、中间实 —— 硬切的横幅读作弹窗', () => {
    expect(bannerAlpha(0)).toBeCloseTo(0)
    expect(bannerAlpha(BANNER_MS / 2)).toBeCloseTo(1)
    expect(bannerAlpha(BANNER_MS)).toBeCloseTo(0)
  })

  it('过期后恒为 0', () => {
    expect(bannerAlpha(BANNER_MS + 500)).toBe(0)
  })
})
