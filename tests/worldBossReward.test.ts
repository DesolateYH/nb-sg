import { describe, it, expect } from 'vitest'
import { MOBS } from '../shared/mobs'
import { worldBossAt, WORLD_BOSS } from '../shared/worldBoss'
import { bossBaseReward, bossRewardShare } from '../shared/worldBossReward'

const BOSS = worldBossAt(0)!

describe('世界 BOSS 奖励（纯派生）', () => {
  it('没有 BOSS 或坏输入时奖励全为 0，不产出 NaN', () => {
    expect(bossBaseReward(null, 10)).toEqual({ exp: 0, wuzhu: 0, dropRolls: 0 })
    for (const lv of [NaN, Infinity, -Infinity, -1]) {
      const r = bossBaseReward(BOSS, lv)
      expect(Number.isFinite(r.exp)).toBe(true)
      expect(r.exp).toBeGreaterThanOrEqual(0)
    }
  })

  it('基础奖励取自怪种经验 × BOSS 经验倍率，等级越高越多', () => {
    const r = bossBaseReward(BOSS, 10)
    expect(r.exp).toBeGreaterThan(MOBS[BOSS.mobType].exp * BOSS.expMul)
    expect(r.dropRolls).toBe(WORLD_BOSS.dropRolls)
    expect(bossBaseReward(BOSS, 20).exp).toBeGreaterThan(r.exp)
    expect(bossBaseReward(BOSS, 20).wuzhu).toBeGreaterThan(r.wuzhu)
  })

  it('两人平分的份额为正，且两人之和不超过基础奖励（向下取整不凭空印数）', () => {
    const base = bossBaseReward(BOSS, 10)
    const a = bossRewardShare(base, 1, 2)
    const b = bossRewardShare(base, 1, 2)
    expect(a.exp).toBeGreaterThan(0)
    expect(a.wuzhu).toBeGreaterThan(0)
    expect(a.exp).toBe(b.exp)
    expect(a.exp + b.exp).toBeLessThanOrEqual(base.exp)
    expect(a.wuzhu + b.wuzhu).toBeLessThanOrEqual(base.wuzhu)
  })

  it('贡献越高的份额越大；贡献 clamp 到总量，非法分母归零', () => {
    const base = bossBaseReward(BOSS, 10)
    expect(bossRewardShare(base, 3, 4).exp).toBeGreaterThan(bossRewardShare(base, 1, 4).exp)
    expect(bossRewardShare(base, 5, 4)).toEqual(base)
    for (const [my, total] of [[1, 0], [1, -2], [NaN, 4], [1, Infinity], [-1, 4]] as const) {
      expect(bossRewardShare(base, my, total)).toEqual({ exp: 0, wuzhu: 0, dropRolls: 0 })
    }
  })

  it('同一输入恒定，且各字段都是非负整数', () => {
    const r = bossRewardShare(bossBaseReward(BOSS, 10), 1, 3)
    expect(r).toEqual(bossRewardShare(bossBaseReward(BOSS, 10), 1, 3))
    for (const v of Object.values(r)) expect(Number.isInteger(v) && v >= 0).toBe(true)
  })
})
