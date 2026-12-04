import { describe, expect, it } from 'vitest'
import { MOBS } from '../shared/mobs'
import { WORLD_BOSS, worldBossAt, type WorldBoss } from '../shared/worldBoss'
import { bossBaseReward, bossRewardShare } from '../shared/worldBossReward'

const BOSS = worldBossAt(0)!

describe('世界 BOSS 奖励变异硬化（worldBossReward）', () => {
  it('五铢随等级线性增长：80 + 每级 12，等级封顶 100', () => {
    expect(bossBaseReward(BOSS, 0).wuzhu).toBe(80)
    expect(bossBaseReward(BOSS, 10).wuzhu).toBe(200)
    expect(bossBaseReward(BOSS, 100).wuzhu).toBe(80 + 100 * 12)
    expect(bossBaseReward(BOSS, 150).wuzhu).toBe(80 + 100 * 12)
  })

  it('等级按整数级计：2.5 级按 2 级算', () => {
    expect(bossBaseReward(BOSS, 2.5).wuzhu).toBe(80 + 2 * 12)
  })

  it('无穷等级不当成满级，退化为 0 级', () => {
    expect(bossBaseReward(BOSS, Number.POSITIVE_INFINITY).wuzhu).toBe(80)
    expect(bossBaseReward(BOSS, Number.POSITIVE_INFINITY).exp)
      .toBe(bossBaseReward(BOSS, 0).exp)
  })

  it('未知怪种的基础经验为 0，经验奖励为 0（不沿用别的怪的经验）', () => {
    const fake: WorldBoss = { ...BOSS, mobType: 'no_such_mob' as WorldBoss['mobType'] }
    expect(bossBaseReward(fake, 10).exp).toBe(0)
  })

  it('经验按四舍五入计：每个怪种在 10 级时的经验都等于 round(经验 × 5 × 1.5)（35 × 7.5 = 262.5 取 263）', () => {
    for (const type of Object.keys(MOBS) as WorldBoss['mobType'][]) {
      const b = { ...BOSS, mobType: type }
      expect(bossBaseReward(b, 10).exp).toBe(Math.round(MOBS[type].exp * WORLD_BOSS.expMul * 1.5))
    }
    expect(bossBaseReward({ ...BOSS, mobType: 'xiaomihou' }, 10).exp).toBe(263)
  })

  it('没有 BOSS 时奖励全为 0；BOSS 的掉落次数从常量表带出（3 次）', () => {
    expect(bossBaseReward(null, 10)).toEqual({ exp: 0, wuzhu: 0, dropRolls: 0 })
    expect(bossBaseReward(BOSS, 0).dropRolls).toBe(3)
  })

  it('份额表的整除与取整：1/2 份额的经验与五铢向下取整', () => {
    const base = { exp: 3, wuzhu: 3, dropRolls: 3 }
    expect(bossRewardShare(base, 1, 2)).toEqual({ exp: 1, wuzhu: 1, dropRolls: 1 })
  })

  it('份额分母为 0 时全部归零，不因 Infinity 比例拿满（只认 total > 0）', () => {
    const base = { exp: 10, wuzhu: 10, dropRolls: 3 }
    expect(bossRewardShare(base, 1, 0)).toEqual({ exp: 0, wuzhu: 0, dropRolls: 0 })
  })

  it('份额贡献为 NaN 时归零，不把 NaN 漏进奖励', () => {
    const base = { exp: 10, wuzhu: 10, dropRolls: 3 }
    expect(bossRewardShare(base, Number.NaN, 4)).toEqual({ exp: 0, wuzhu: 0, dropRolls: 0 })
  })

  it('贡献超过总量时比例夹到 1（不是按超出的倍数放大）', () => {
    const base = { exp: 10, wuzhu: 10, dropRolls: 3 }
    expect(bossRewardShare(base, 8, 4)).toEqual(base)
  })
})
