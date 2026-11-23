import { describe, it, expect } from 'vitest'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { stepMob, stepProjectile } from '../shared/sim'
import { BAJUN_EAST, blocked } from '../shared/map'
import {
  MOB_COUNT, MOB_R, MOB_RESPAWN_S, PATROL_RADIUS, SIM_DT,
} from '../shared/constants'
import { applyStatus } from '../shared/status'
import { projectileCanHit } from '../shared/proj'
import { newMob } from '../server/spawner'
import type { MobState, ProjectileState, Waypoint } from '../shared/types'

const MAP = BAJUN_EAST

function mk(type: MobState['type'] = 'zhuyeqing', over: Partial<MobState> = {}): MobState {
  const sp = MOB_SPAWNS.find((s) => s.type === type)!
  return { ...newMob(sp), ...over }
}

function run(m: MobState, target: Waypoint | null, steps: number) {
  const acts = []
  for (let i = 0; i < steps; i++) acts.push(...stepMob(m, SIM_DT, MAP, target))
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

  it('刷新点数等于 MOB_COUNT，且四种怪一种不少', () => {
    expect(MOB_SPAWNS).toHaveLength(MOB_COUNT)
    const types = new Set(MOB_SPAWNS.map((s) => s.type))
    // 目录里有的每一种都得真的刷得出来 —— 只在表里存在的怪等于不存在
    expect(types).toEqual(new Set(Object.keys(MOBS)))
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

  it('每种怪各有自己的颜色与形体，不共用一个红方块', () => {
    const tints = Object.values(MOBS).map((c) => c.tint)
    expect(new Set(tints).size).toBe(Object.keys(MOBS).length)
    const shapes = Object.values(MOBS).map((c) => c.shape)
    expect(new Set(shapes).size).toBe(Object.keys(MOBS).length)
  })

  /**
   * 分带递进的全部意思就是「越往外越强」。四种怪按等级排下来，
   * 血、伤、经验三项都必须同向递增 —— 有一项不涨，那一带就没有去的理由。
   */
  it('四种怪按等级递增：血、伤、经验三项都不许倒挂', () => {
    const byLevel = Object.values(MOBS).sort((a, b) => a.level - b.level)
    for (let i = 1; i < byLevel.length; i++) {
      const prev = byLevel[i - 1]
      const cur = byLevel[i]
      expect(cur.maxHp, cur.name).toBeGreaterThan(prev.maxHp)
      expect(cur.atk, cur.name).toBeGreaterThan(prev.atk)
      expect(cur.exp, cur.name).toBeGreaterThan(prev.exp)
    }
  })

  /**
   * 「竹叶青」字面就是竹叶的青色，是条绿蛇。三种怪原来共用一个红色
   * （0xc4574a），把绿蛇画成红的属于还原错误，这条测试钉住它。
   */
  it('竹叶青必须是绿的 —— 名字就写着', () => {
    const t = MOBS.zhuyeqing.tint
    const r = (t >> 16) & 0xff
    const g = (t >> 8) & 0xff
    const b = t & 0xff
    expect(g).toBeGreaterThan(r)
    expect(g).toBeGreaterThan(b)
    expect(MOBS.zhuyeqing.shape).toBe('snake')
  })

  it('渲染尺寸符合形体：蛇矮而长，猴立得高', () => {
    expect(MOBS.zhuyeqing.rw).toBeGreaterThan(MOBS.zhuyeqing.rh * 2)
    expect(MOBS.xiaomihou.rh).toBeGreaterThan(MOBS.xiaomihou.rw)
    // 渲染尺寸与碰撞半径无关，碰撞永远是 MOB_R
    expect(MOB_R).toBe(18)
  })

  it('三种怪的秘籍加起来覆盖全部已实现职业', () => {
    const manuals = new Set(
      Object.values(MOBS).flatMap((c) => c.drops.filter((d) => d.itemId.startsWith('mj_')).map((d) => d.itemId)),
    )
    expect(manuals).toEqual(new Set([
      'mj_zhenyuanruti', 'mj_jiandangbahuang', 'mj_bawangfu', 'mj_kuangyanyong',
      'mj_lingmaijieluo', 'mj_jianzhen',
    ]))
  })
})

describe('newMob 初始状态', () => {
  it('出生在巡逻圆上（相位 0 = 圆心正右方），spawnX/Y 是圆心', () => {
    for (const sp of MOB_SPAWNS) {
      const m = newMob(sp)
      expect(m.spawnX).toBe(sp.x)
      expect(m.spawnY).toBe(sp.y)
      expect(m.patrolPhase).toBe(0)
      expect(m.x).toBe(sp.x + PATROL_RADIUS)
      expect(m.y).toBe(sp.y)
      expect(Math.hypot(m.x - m.spawnX, m.y - m.spawnY)).toBeCloseTo(PATROL_RADIUS, 6)
    }
  })

  it('八个怪的出生点都不在障碍里', () => {
    for (const sp of MOB_SPAWNS) {
      const m = newMob(sp)
      expect(blocked(MAP, m.x, m.y, MOB_R)).toBe(false)
    }
  })
})

describe('stepMob 巡逻', () => {
  it('无目标时始终贴着巡逻圆走，半径不漂移', () => {
    const m = mk('zhuyeqing')
    for (let i = 0; i < 3000; i++) {
      stepMob(m, SIM_DT, MAP, null)
      const r = Math.hypot(m.x - m.spawnX, m.y - m.spawnY)
      expect(Math.abs(r - PATROL_RADIUS)).toBeLessThan(2)
    }
  })

  it('第一个子步不瞬移 —— 出生位置本来就在圆上', () => {
    const m = mk('zhuyeqing')
    const x0 = m.x
    const y0 = m.y
    stepMob(m, SIM_DT, MAP, null)
    expect(Math.hypot(m.x - x0, m.y - y0)).toBeLessThan(MOBS.zhuyeqing.speed * SIM_DT + 0.001)
  })

  it('丢掉目标后走回巡逻圆而不是瞬移过去', () => {
    const m = mk('xiaomihou')
    // 朝外拉：目标在感知范围内（180 < senseRange 200），追到停手距离时已出圆
    run(m, { x: m.x + 180, y: m.y }, 200)
    const before = Math.hypot(m.x - m.spawnX, m.y - m.spawnY)
    expect(before).toBeGreaterThan(PATROL_RADIUS + 20)

    const x0 = m.x
    const y0 = m.y
    stepMob(m, SIM_DT, MAP, null)
    // 一个子步最多走自己的速度那么远
    expect(Math.hypot(m.x - x0, m.y - y0)).toBeLessThan(MOBS.xiaomihou.speed * SIM_DT + 1)

    run(m, null, 600)
    expect(Math.abs(Math.hypot(m.x - m.spawnX, m.y - m.spawnY) - PATROL_RADIUS)).toBeLessThan(3)
  })

  it('巡逻全程不进障碍', () => {
    for (const sp of MOB_SPAWNS) {
      const m = newMob(sp)
      for (let i = 0; i < 1200; i++) {
        stepMob(m, SIM_DT, MAP, null)
        expect(blocked(MAP, m.x, m.y, 0), `${sp.id} 第 ${i} 步撞障碍`).toBe(false)
      }
    }
  })
})

describe('stepMob 追击与攻击', () => {
  it('玩家进感知范围时朝玩家移动（两轴都动）', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 100, y: m.y + 100 }
    const d0 = Math.hypot(target.x - m.x, target.y - m.y)
    run(m, target, 10)
    expect(Math.hypot(target.x - m.x, target.y - m.y)).toBeLessThan(d0)
  })

  it('感知范围按 2D 距离算，不是只看 x', () => {
    const m = mk('zhuyeqing')
    // x 只差 10，但 y 差 900 → 2D 距离远超 senseRange 200，不该追
    const far = { x: m.x + 10, y: m.y + 900 }
    const x0 = m.x
    const y0 = m.y
    run(m, far, 3)
    expect(Math.hypot(m.x - x0, m.y - y0)).toBeLessThan(6)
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

  it('出手时朝向转向玩家', () => {
    const m = mk('zhuyeqing')
    run(m, { x: m.x, y: m.y + 20 }, 1)
    expect(m.facing).toBeCloseTo(Math.PI / 2, 3)
  })

  it('减速时追击位移按状态的幅度缩，不再是布尔开关', () => {
    const a = mk('hongdiao')
    const b = mk('hongdiao')
    applyStatus(b.statuses, 'jiansu', 1, 0.5)
    const ax0 = a.x
    const bx0 = b.x
    run(a, { x: a.x + 150, y: a.y }, 1)
    run(b, { x: b.x + 150, y: b.y }, 1)
    expect(b.x - bx0).toBeCloseTo((a.x - ax0) * 0.5, 4)
  })
})

describe('stepMob 击退与硬直', () => {
  it('昏迷时既不移动也不攻击', () => {
    const m = mk('zhuyeqing', { vx: 0, vy: 0 })
    applyStatus(m.statuses, 'hunmi', 1)
    const x0 = m.x
    const y0 = m.y
    expect(run(m, { x: m.x + 20, y: m.y }, 5).filter((a) => a.type === 'attack'))
      .toEqual([])
    expect(m.x).toBeCloseTo(x0, 6)
    expect(m.y).toBeCloseTo(y0, 6)
  })

  it('昏迷时即使速度已归零也不摆跑步姿势 —— 站着不动却跑是骗人', () => {
    const m = mk('zhuyeqing')
    // 先追一步，anim 是 run
    run(m, { x: m.x + 100, y: m.y }, 1)
    expect(m.anim).toBe('run')
    // 昏迷：速度衰减到 0 之后，anim 要回到 idle
    applyStatus(m.statuses, 'hunmi', 1)
    run(m, null, 40)
    expect(m.vx).toBe(0)
    expect(m.vy).toBe(0)
    expect(m.anim).not.toBe('run')
  })

  it('击退硬直走 hitstop，不给怪挂任何状态', () => {
    // hitstop 是物理表现不是异常：0.25 秒、只为不让 AI 抹掉击退速度。
    // 做成状态的话每次剑荡八荒都会在怪头上闪一个「昏」字图标
    const m = mk('zhuyeqing', { hitstop: 1, vx: 180, vy: 120 })
    const x0 = m.x
    run(m, null, 1)
    expect(m.x).toBeGreaterThan(x0)
    expect(m.statuses).toEqual([])
    // 40 步足够让摩擦把速度磨到 0（0.88^30 已经降到 2.3%），
    // 同时 hitstop 还没走完——走完了就会落进巡逻分支，vx 会被重新赋值
    run(m, null, 40)
    expect(m.hitstop).toBeGreaterThan(0)
    expect(m.vx).toBe(0)
    expect(m.vy).toBe(0)
  })

  it('被击退推进障碍里时下一步被推回可通行处', () => {
    // 直接把怪放进中心村西北角块，再给一步
    const m = mk('zhuyeqing', { x: 1088, y: 1088, hitstop: 1, vx: 0, vy: 0 })
    stepMob(m, SIM_DT, MAP, null)
    expect(blocked(MAP, m.x, m.y, 0)).toBe(false)
  })

  it('怪身上的 DoT 也以 statusTick 吐出来', () => {
    const m = mk('zhuyeqing')
    applyStatus(m.statuses, 'zhuihun', 9, 5)
    const acts = run(m, null, Math.round(3 / SIM_DT))
    expect(acts.filter((a) => a.type === 'statusTick').length).toBe(1)
  })
})

describe('stepMob 死亡与重生', () => {
  it('倒计时走完在巡逻圆的相位 0 处满血复活', () => {
    const m = mk('xiaomihou', {
      x: 300, y: 300, dead: true, hp: 0, respawn: MOB_RESPAWN_S, lastHitBy: 'p1',
    })
    run(m, null, Math.ceil(MOB_RESPAWN_S / SIM_DT) + 1)
    expect(m.dead).toBe(false)
    expect(m.hp).toBe(m.maxHp)
    expect(m.lastHitBy).toBeNull()
    // 复活那一步落在相位 0，循环可能多跑一步，留点余量
    expect(Math.hypot(m.x - (m.spawnX + PATROL_RADIUS), m.y - m.spawnY)).toBeLessThan(6)
  })

  it('死亡期间不动不攻击', () => {
    const m = mk('zhuyeqing', { dead: true, hp: 0, respawn: MOB_RESPAWN_S })
    const x0 = m.x
    expect(run(m, { x: m.x + 10, y: m.y }, 5)).toEqual([])
    expect(m.x).toBe(x0)
  })
})

describe('stepProjectile 追踪弹道', () => {
  function mkProj(over: Partial<ProjectileState> = {}): ProjectileState {
    return {
      id: 'pr1', kind: 'chiyanxi', ownerId: 'p1', targetId: 'm1',
      x: 1200, y: 1200, vx: 420, vy: 0,
      radius: 12, damage: 10, applies: [], traveled: 0, maxRange: 224,
      ...over,
    }
  }

  it('每步把速度方向重新指向目标，速率不变', () => {
    const pr = mkProj()
    const speed0 = Math.hypot(pr.vx, pr.vy)
    stepProjectile(pr, SIM_DT, MAP, { x: 1200, y: 1400 })
    expect(Math.hypot(pr.vx, pr.vy)).toBeCloseTo(speed0, 6)
    expect(pr.vy).toBeGreaterThan(0)
  })

  it('没有目标时直飞，方向不变', () => {
    const pr = mkProj()
    stepProjectile(pr, SIM_DT, MAP, null)
    expect(pr.vy).toBe(0)
    expect(pr.x).toBeGreaterThan(1200)
  })

  it('追踪目标坐标非有限时忽略目标保持直线，不把 vx/x/traveled 毒成 NaN', () => {
    // Infinity/Infinity = NaN：目标坏一个坐标，整发弹丸当帧坐标变 NaN，
    // 命中距离判定全失效，等于穿透所有目标。
    const pr = mkProj()
    expect(stepProjectile(pr, SIM_DT, MAP, { x: Infinity, y: 1200 })).toBe(true)
    expect(pr.vx).toBe(420)
    expect(pr.vy).toBe(0)
    expect(pr.x).toBeGreaterThan(1200)
    expect(Number.isFinite(pr.traveled)).toBe(true)

    const pr2 = mkProj()
    expect(stepProjectile(pr2, SIM_DT, MAP, { x: NaN, y: NaN })).toBe(true)
    expect(pr2.vx).toBe(420)
    expect(Number.isFinite(pr2.traveled)).toBe(true)
  })

  it('飞够 maxRange 后销毁', () => {
    const pr = mkProj({ maxRange: 30 })
    let alive = true
    for (let i = 0; i < 100 && alive; i++) alive = stepProjectile(pr, SIM_DT, MAP, null)
    expect(alive).toBe(false)
    expect(pr.traveled).toBeGreaterThanOrEqual(30)
  })

  it('飞出地图边界后销毁', () => {
    const pr = mkProj({ x: 10, y: 10, vx: -400, vy: 0, maxRange: 99999 })
    let alive = true
    for (let i = 0; i < 100 && alive; i++) alive = stepProjectile(pr, SIM_DT, MAP, null)
    expect(alive).toBe(false)
  })

  it('零速度弹丸按 dt 消耗寿命，到 maxRange 就销毁 —— 不永生但期间仍可被命中', () => {
    const pr = mkProj({ vx: 0, vy: 0, maxRange: 100 })
    const x0 = pr.x
    const steps = Math.ceil(pr.maxRange / SIM_DT) + 10
    let alive = true
    for (let i = 0; i < steps && alive; i++) alive = stepProjectile(pr, SIM_DT, MAP, null)
    expect(alive).toBe(false)
    expect(pr.x).toBe(x0)
    // 追踪也救不回速率，但同样按寿命回收，不会变成永生
    const homing = mkProj({ vx: 0, vy: 0, maxRange: 100 })
    expect(stepProjectile(homing, SIM_DT, MAP, { x: 2000, y: 2000 })).toBe(true)
    expect(homing.traveled).toBeCloseTo(SIM_DT, 6)
  })

  it('障碍不拦弹丸 —— 锁定必中，被墙挡下会自相矛盾', () => {
    // 中心村西北那间屋舍（x 1024..1144，y 1030..1104）横切在路上
    const pr = mkProj({ x: 1000, y: 1088, vx: 400, vy: 0, maxRange: 99999 })
    for (let i = 0; i < 30; i++) {
      expect(stepProjectile(pr, SIM_DT, MAP, null)).toBe(true)
    }
    expect(pr.x).toBeGreaterThan(1144)
  })

  it('dt=0/NaN 不毒坐标：位置与 traveled 不变，NaN 速度弹丸当场销毁而不是永生', () => {
    const pr = mkProj()
    expect(stepProjectile(pr, 0, MAP, null)).toBe(true)
    expect(pr.x).toBe(1200)
    expect(pr.traveled).toBe(0)

    const pr2 = mkProj()
    expect(stepProjectile(pr2, NaN, MAP, null)).toBe(true)
    expect(pr2.x).toBe(1200)
    expect(Number.isFinite(pr2.x)).toBe(true)
    expect(Number.isFinite(pr2.traveled)).toBe(true)

    const bad = mkProj({ x: NaN, y: NaN, vx: NaN, vy: NaN, traveled: NaN })
    expect(stepProjectile(bad, SIM_DT, MAP, null)).toBe(false)
  })

  it('怪物 dt=0/NaN 是空步：不产生 NaN 速度，NaN 不秒清冷却与复活', () => {
    const m = mk('zhuyeqing')
    m.attackCd = 5
    const x0 = m.x
    const y0 = m.y
    stepMob(m, 0, MAP, null)
    expect(m.x).toBe(x0)
    expect(m.y).toBe(y0)
    expect(Number.isFinite(m.vx)).toBe(true)
    expect(m.vx).toBe(0)
    expect(m.attackCd).toBe(5)

    const m2 = mk('zhuyeqing')
    m2.attackCd = 5
    stepMob(m2, NaN, MAP, null)
    expect(m2.attackCd).toBe(5)
    expect(Number.isFinite(m2.vx)).toBe(true)
    expect(Number.isFinite(m2.x)).toBe(true)

    const dead = mk('zhuyeqing', { dead: true, hp: 0, respawn: 10 })
    stepMob(dead, NaN, MAP, null)
    expect(dead.dead).toBe(true)
    expect(dead.respawn).toBe(10)
  })
})

describe('stepMob 未知怪种', () => {
  const target: Waypoint = { x: 200, y: 300 }

  it('类型不在 MOBS 表里时不抛错、不产生 NaN 坐标 —— 一个坏怪不能拖垮整帧', () => {
    const m = mk('zhuyeqing', { type: 'ghost' as MobState['type'] })
    expect(() => stepMob(m, SIM_DT, MAP, target)).not.toThrow()
    expect(Number.isFinite(m.x)).toBe(true)
    expect(Number.isFinite(m.y)).toBe(true)
    expect(Number.isFinite(m.vx)).toBe(true)
  })

  it('原型链键（toString）也不该被当成怪配置 —— 否则 NaN 坐标会被 settle 洗成出生点瞬移', () => {
    const m = mk('zhuyeqing', { type: 'toString' as MobState['type'] })
    const x0 = m.x
    const y0 = m.y
    expect(() => stepMob(m, SIM_DT, MAP, target)).not.toThrow()
    expect(m.x).toBe(x0)
    expect(m.y).toBe(y0)
    expect(Number.isFinite(m.vx)).toBe(true)
  })
})

describe('projectileCanHit 的目标 id 守门', () => {
  it('非字符串 targetId 永不命中 —— 未锁定弹也不能借 null 分支混过去', () => {
    // id 的既有语义是字符串；数组/对象/数字等坏值经 ToPropertyKey 可能碰到真目标，
    // 而未锁定弹当前对任何 targetId 都直接返回 true，等于给坏值开了后门。
    for (const bad of [123, undefined, null, {}, []]) {
      expect(projectileCanHit({ targetId: null }, bad as any)).toBe(false)
      expect(projectileCanHit({ targetId: 'm1' }, bad as any)).toBe(false)
    }
    // 合法字符串的语义不变
    expect(projectileCanHit({ targetId: null }, 'm1')).toBe(true)
    expect(projectileCanHit({ targetId: 'm1' }, 'm1')).toBe(true)
    expect(projectileCanHit({ targetId: 'm1' }, 'm2')).toBe(false)
  })
})
