import { describe, it, expect } from 'vitest'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { stepMob } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import { SIM_DT, MOB_COUNT, MOB_RESPAWN_S } from '../shared/constants'
import { newMob } from '../server/spawner'
import type { MobState } from '../shared/types'

function mk(type: MobState['type'] = 'zhuyeqing', over: Partial<MobState> = {}): MobState {
  const sp = MOB_SPAWNS.find((s) => s.type === type)!
  return { ...newMob(sp), ...over }
}

function run(m: MobState, target: { x: number; y: number } | null, steps: number) {
  const acts = []
  for (let i = 0; i < steps; i++) acts.push(...stepMob(m, SIM_DT, BAJUN_EAST, target))
  return acts
}

describe('怪物配置', () => {
  it('三种怪的数值与 spec 一致', () => {
    expect([MOBS.zhuyeqing.name, MOBS.zhuyeqing.level, MOBS.zhuyeqing.maxHp, MOBS.zhuyeqing.atk, MOBS.zhuyeqing.speed, MOBS.zhuyeqing.exp])
      .toEqual(['竹叶青', 1, 40, 5, 60, 20])
    expect([MOBS.xiaomihou.name, MOBS.xiaomihou.level, MOBS.xiaomihou.maxHp, MOBS.xiaomihou.atk, MOBS.xiaomihou.speed, MOBS.xiaomihou.exp])
      .toEqual(['小猕猴', 2, 60, 7, 90, 35])
    expect([MOBS.hongdiao.name, MOBS.hongdiao.level, MOBS.hongdiao.maxHp, MOBS.hongdiao.atk, MOBS.hongdiao.speed, MOBS.hongdiao.exp])
      .toEqual(['红貂', 3, 80, 9, 110, 50])
  })

  it('刷新点正好 8 个，且三种怪都有', () => {
    expect(MOB_SPAWNS).toHaveLength(MOB_COUNT)
    const types = new Set(MOB_SPAWNS.map((s) => s.type))
    expect(types).toEqual(new Set(['zhuyeqing', 'xiaomihou', 'hongdiao']))
  })

  it('每种怪的掉落表里五铢必掉，秘籍概率 5%', () => {
    for (const cfg of Object.values(MOBS)) {
      const wuzhu = cfg.drops.find((d) => d.itemId === 'wuzhu')!
      expect(wuzhu.chance).toBe(1)
      expect(wuzhu.min).toBeGreaterThan(0)
      for (const d of cfg.drops) {
        if (d.itemId.startsWith('mj_')) expect(d.chance).toBe(0.05)
      }
    }
  })

  it('三种怪的秘籍加起来覆盖 4 个职业', () => {
    const manuals = new Set(
      Object.values(MOBS).flatMap((c) => c.drops.filter((d) => d.itemId.startsWith('mj_')).map((d) => d.itemId)),
    )
    expect(manuals).toEqual(new Set([
      'mj_zhenyuanruti', 'mj_jiandangbahuang', 'mj_bawangfu', 'mj_kuangyanyong',
    ]))
  })
})

describe('stepMob 巡逻', () => {
  it('无目标时在巡逻区间内来回走，不越界', () => {
    const m = mk('zhuyeqing')
    for (let i = 0; i < 3000; i++) {
      stepMob(m, SIM_DT, BAJUN_EAST, null)
      expect(m.x).toBeGreaterThanOrEqual(m.patrolMin - 2)
      expect(m.x).toBeLessThanOrEqual(m.patrolMax + 2)
    }
  })

  it('走到巡逻边界会掉头', () => {
    const m = mk('zhuyeqing')
    m.x = m.patrolMax
    m.facing = 1
    run(m, null, 5)
    expect(m.facing).toBe(-1)
  })
})

describe('stepMob 追击与攻击', () => {
  it('玩家进入感知范围时朝玩家移动', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 150, y: m.y }
    const x0 = m.x
    run(m, target, 10)
    expect(m.x).toBeGreaterThan(x0)
    expect(m.facing).toBe(1)
  })

  it('玩家在感知范围外时不追', () => {
    const m = mk('zhuyeqing')
    const far = { x: m.x + 900, y: m.y }
    const x0 = m.x
    run(m, far, 3)
    expect(Math.abs(m.x - x0)).toBeLessThan(6)
  })

  it('进入攻击距离后产生 attack 动作并进入 CD', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 20, y: m.y }
    const acts = run(m, target, 1)
    expect(acts).toEqual([{ type: 'attack' }])
    expect(m.attackCd).toBeGreaterThan(0)
  })

  it('CD 未走完不会连续出手', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 20, y: m.y }
    run(m, target, 1)
    expect(run(m, target, 2)).toEqual([])
  })

  it('昏迷时既不移动也不攻击', () => {
    const m = mk('zhuyeqing', { stun: 1 })
    const target = { x: m.x + 20, y: m.y }
    const x0 = m.x
    expect(run(m, target, 5)).toEqual([])
    expect(m.x).toBeCloseTo(x0, 5)
  })

  it('减速时速度减半', () => {
    const a = mk('hongdiao')
    const b = mk('hongdiao', { slow: 1 })
    run(a, { x: a.x + 150, y: a.y }, 1)
    run(b, { x: b.x + 150, y: b.y }, 1)
    const spawnX = MOB_SPAWNS.find((s) => s.type === 'hongdiao')!.x
    expect(b.x - spawnX).toBeCloseTo((a.x - spawnX) * 0.5, 4)
  })
})

describe('stepMob 死亡与重生', () => {
  it('死亡后倒计时走完在原刷新点满血复活', () => {
    const m = mk('xiaomihou')
    m.x = m.patrolMax
    m.dead = true
    m.hp = 0
    m.respawn = MOB_RESPAWN_S
    m.lastHitBy = 'p1'

    for (let i = 0; i < Math.ceil(MOB_RESPAWN_S / SIM_DT) + 2; i++) {
      stepMob(m, SIM_DT, BAJUN_EAST, null)
    }
    expect(m.dead).toBe(false)
    expect(m.hp).toBe(m.maxHp)
    // 复活瞬间落在 spawnX，但循环还会多跑几步，此时它已开始巡逻，所以留几 px 容差
    expect(Math.abs(m.x - m.spawnX)).toBeLessThan(5)
    expect(m.lastHitBy).toBeNull()
  })

  it('死亡期间不动不攻击', () => {
    const m = mk('zhuyeqing', { dead: true, hp: 0, respawn: MOB_RESPAWN_S })
    const x0 = m.x
    expect(run(m, { x: m.x + 10, y: m.y }, 5)).toEqual([])
    expect(m.x).toBe(x0)
  })
})
