import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { PROVINCES } from '../shared/world/provinces'
import {
  TICKS_PER_BOSS_CYCLE,
  BOSS_WINDOW_TICKS,
  bossConfigOf,
  activeProvinceAt,
  provinceBossAt,
} from '../shared/world/worldBosses'

describe('worldBosses R1 域 BOSS 地基', () => {
  it('周期与窗口常数与 tick 一致', () => {
    expect(TICKS_PER_BOSS_CYCLE).toBe(TICK_RATE * 300)
    expect(BOSS_WINDOW_TICKS).toBe(TICK_RATE * 90)
  })

  it('九域各有 BOSS 配置，mobType 来自既有 MobType，名字非空', () => {
    for (const p of PROVINCES) {
      const b = bossConfigOf(p.id)
      expect(b).not.toBeNull()
      expect(['zhuyeqing', 'xiaomihou', 'hongdiao', 'xiaohongzhu']).toContain(b!.mobType)
      expect(b!.name.length).toBeGreaterThan(0)
      expect(b!.provinceId).toBe(p.id)
    }
    expect(bossConfigOf('bogus')).toBeNull()
    expect(bossConfigOf('constructor')).toBeNull()
  })

  it('窗口内只有一域的 BOSS，窗口外与坏 tick 都为 null', () => {
    const tick = TICKS_PER_BOSS_CYCLE * 2 + 10
    const active = activeProvinceAt(tick)
    expect(active).not.toBeNull()
    const b = provinceBossAt(tick, active!)
    expect(b).not.toBeNull()
    expect(b!.id).toContain(active!)
    expect(b!.provinceId).toBe(active)
    expect(b!.hpMul).toBeGreaterThan(0)
    const other = PROVINCES.find((p) => p.id !== active)!.id
    expect(provinceBossAt(tick, other)).toBeNull()
    // 隔轮才开：轮次 1 是关闭轮
    expect(activeProvinceAt(TICKS_PER_BOSS_CYCLE + 10)).toBeNull()
    expect(provinceBossAt(TICKS_PER_BOSS_CYCLE + 10, 'zhongzhou')).toBeNull()
    // 窗口之外
    expect(provinceBossAt(BOSS_WINDOW_TICKS + 10, 'zhongzhou')).toBeNull()
    expect(activeProvinceAt(NaN)).toBeNull()
  })
})
