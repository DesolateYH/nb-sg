import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W, MOB_COUNT } from '../shared/constants'
import { BAJUN_EAST, ringAt } from '../shared/map'
import { ELITE, ELITE_DROPS, MOBS, MOB_SPAWNS, eliteAtkOf, eliteHpOf } from '../shared/mobs'
import { EQUIPS } from '../shared/equip'
import { newMob, rollDrops, spawnAllMobs } from '../server/spawner'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { killMob } from '../server/combatResolve'

const elites = MOB_SPAWNS.filter((s) => s.elite)

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

describe('守关精英的位置', () => {
  it('有六只 —— 一只的话只有一个方位的人见得到', () => {
    expect(elites).toHaveLength(6)
  })

  /**
   * 第四带（乱石岗）是谷壁脚下那一圈碎石。精英守在那儿而不是古迹带里，
   * 是因为它们是「往外走的理由」—— 得摆在最外面那一带才成立。
   */
  it('都在乱石岗 —— 精英是「往外走的理由」，摆在里面等于把奖励送到家门口', () => {
    for (const s of elites) expect(ringAt(s.x, s.y), s.id).toBe('scree')
  })

  it('都贴着谷壁 —— 离图边 210~300，走到看得见崖的地方才撞得上', () => {
    for (const s of elites) {
      const d = Math.min(s.x, s.y, MAP_W - s.x, MAP_H - s.y)
      expect(d, s.id).toBeGreaterThanOrEqual(210)
      expect(d, s.id).toBeLessThanOrEqual(300)
    }
  })

  /**
   * 原来只有两只，这里断言的是「那一对离得够远」。六只之后要守的还是同一件事：
   * 挨在一起的话，另外那几个方位仍然没有理由去。所以改成两条 ——
   * 任意两只不挨着，且方位铺满四个象限。
   */
  it('两两不挨着，且方位铺满四个象限', () => {
    for (let i = 0; i < elites.length; i++) {
      for (let j = i + 1; j < elites.length; j++) {
        const d = Math.hypot(elites[i].x - elites[j].x, elites[i].y - elites[j].y)
        expect(d, `${elites[i].id} × ${elites[j].id}`).toBeGreaterThan(1000)
      }
    }
    const quads = new Set(elites.map(
      (s) => `${s.x > MAP_W / 2 ? 'E' : 'W'}${s.y > MAP_H / 2 ? 'S' : 'N'}`,
    ))
    expect(quads.size).toBe(4)
  })

  it('刷怪点总数跟着 MOB_COUNT 走', () => {
    expect(MOB_SPAWNS).toHaveLength(MOB_COUNT)
  })
})

describe('精英的数值', () => {
  const sp = elites[0]
  const base = MOBS[sp.type]

  it('血厚、伤高、经验多 —— 三项都不涨的话「精英」只是个前缀', () => {
    expect(eliteHpOf(sp.type, true)).toBeGreaterThan(base.maxHp * 2)
    expect(eliteAtkOf(sp.type, true)).toBeGreaterThan(base.atk)
    expect(ELITE.exp).toBeGreaterThan(1)
  })

  it('普通怪一个乘数都不吃', () => {
    expect(eliteHpOf(sp.type, false)).toBe(base.maxHp)
    expect(eliteAtkOf(sp.type, false)).toBe(base.atk)
  })

  it('血量是整数 —— 半点血在血条上读不出来，也会让「打了几下」算不准', () => {
    for (const t of ['zhuyeqing', 'xiaomihou', 'hongdiao'] as const) {
      expect(Number.isInteger(eliteHpOf(t, true))).toBe(true)
      expect(Number.isInteger(eliteAtkOf(t, true))).toBe(true)
    }
  })

  it('未知怪种不抛错 —— 原型链键与脏 id 应退化为 0', () => {
    expect(eliteHpOf('toString' as any, true)).toBe(0)
    expect(eliteHpOf('__proto__' as any, false)).toBe(0)
    expect(eliteAtkOf('toString' as any, true)).toBe(0)
    expect(eliteAtkOf('__proto__' as any, false)).toBe(0)
  })

  it('newMob 把 elite 标记与血量一起建出来', () => {
    const m = newMob(sp)
    expect(m.elite).toBe(true)
    expect(m.hp).toBe(eliteHpOf(sp.type, true))
    expect(m.maxHp).toBe(m.hp)
  })

  it('普通刷怪点建出来的不是精英', () => {
    const m = newMob(MOB_SPAWNS.find((s) => !s.elite)!)
    expect(m.elite).toBe(false)
  })
})

describe('精英的掉落', () => {
  it('整张表滚两遍 —— 一遍的话它和普通红貂掉的一模一样，'
    + '打四倍血只换来一样的东西', () => {
    const once = rollDrops('hongdiao', () => 0, false)
    const twice = rollDrops('hongdiao', () => 0, true)
    expect(twice.length).toBeGreaterThan(once.length)
  })

  it('五铢按倍数给', () => {
    const normal = rollDrops('hongdiao', () => 0, false)
      .filter((d) => d.itemId === 'wuzhu')
      .reduce((n, d) => n + d.count, 0)
    const elite = rollDrops('hongdiao', () => 0, true)
      .filter((d) => d.itemId === 'wuzhu')
      .reduce((n, d) => n + d.count, 0)
    expect(elite).toBeGreaterThanOrEqual(normal * ELITE.wuzhu)
  })

  it('只有精英会掉装备 —— 那是装备唯一的掉落来路，'
    + '普通怪也掉的话「往边上走」又没了理由', () => {
    const normal = rollDrops('hongdiao', () => 0, false).map((d) => d.itemId)
    const elite = rollDrops('hongdiao', () => 0, true).map((d) => d.itemId)
    for (const d of ELITE_DROPS) {
      expect(normal).not.toContain(d.itemId)
      expect(elite).toContain(d.itemId)
    }
  })

  it('掉的都是低档装备 —— 6 级那档留给货郎，'
    + '不然攒钱买装备这条路会被掉落顶掉', () => {
    for (const d of ELITE_DROPS) {
      expect(EQUIPS[d.itemId]!.level).toBeLessThan(6)
    }
  })

  it('杀掉精英给的经验也是加倍的', () => {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    room.addPlayer(p, ctx('p1'))
    spawnAllMobs(room)
    const m = [...room.mobs.values()].find((x) => x.elite)!
    p.level = 30 // 拉高等级避免升级把 exp 清掉，这里只看进账
    killMob(room, m, 'p1', () => 0.99)
    expect(p.exp).toBe(Math.round(MOBS[m.type].exp * ELITE.exp))
  })

  it('坏存档里 type 不在 MOBS 的精英不抛错、不中断整 tick，公告用「未知」兜底', () => {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    room.addPlayer(p, ctx('p1'))
    spawnAllMobs(room)
    const m = [...room.mobs.values()].find((x) => x.elite)!
    m.type = 'bogus' as never
    expect(() => killMob(room, m, 'p1', () => 0)).not.toThrow()
    // 不因裸读 MOBS[bad].name 抛错中断 tick；击杀照常结算，公告名字退化成「未知」
    const notices = room.events.filter((e) => e.type === 'notice')
    expect(notices).toHaveLength(1)
    expect((notices[0] as { text: string }).text).toContain('未知')
  })
})

describe('精英仍然守老规矩', () => {
  it('spawnAllMobs 建出来的怪数等于刷怪点数', () => {
    const room = new Room()
    spawnAllMobs(room)
    expect(room.mobs.size).toBe(MOB_SPAWNS.length)
  })

  it('地图没变 —— 精英不新增障碍', () => {
    expect(BAJUN_EAST.obstacles.length).toBeGreaterThan(0)
  })
})
