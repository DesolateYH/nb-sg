import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleBountyClaim, handleBountyTake, handleShopSell } from '../server/net'
import { killMob } from '../server/combatResolve'
import { spawnAllMobs } from '../server/spawner'
import { addItem } from '../server/inventory'
import { BOARD, MERCHANT } from '../shared/npc'
import { bountyOf } from '../shared/bounty'
import { emptyStats, parseStats, rankPlayers } from '../shared/stats'
import { Store } from '../server/persistence'
import { buildSelf, buildWorld } from '../server/loop'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  spawnAllMobs(room)
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.level = 30
  return { room, p }
}

describe('emptyStats', () => {
  it('四项都从 0 起', () => {
    expect(emptyStats()).toEqual({ kills: 0, elites: 0, deaths: 0, bounties: 0 })
  })
})

describe('记账', () => {
  it('杀一只怪记一笔', () => {
    const { room, p } = setup()
    const m = [...room.mobs.values()].find((x) => !x.elite)!
    killMob(room, m, 'p1', () => 0.99)
    expect(p.stats.kills).toBe(1)
    expect(p.stats.elites).toBe(0)
  })

  it('精英**同时**记进总数与精英数 —— 分开记的话「击杀」那一栏会漏掉精英', () => {
    const { room, p } = setup()
    const m = [...room.mobs.values()].find((x) => x.elite)!
    killMob(room, m, 'p1', () => 0.99)
    expect(p.stats.kills).toBe(1)
    expect(p.stats.elites).toBe(1)
  })

  it('队友分到经验但不记击杀 —— 记账的是「谁打的」', () => {
    const room = new Room()
    spawnAllMobs(room)
    const a = newPlayer('p1', '甲', 'jianshi', room.map)
    const b = newPlayer('p2', '乙', 'jianshi', room.map)
    room.addPlayer(a, ctx('p1'))
    room.addPlayer(b, ctx('p2'))
    const m = [...room.mobs.values()][0]
    killMob(room, m, 'p1', () => 0.99)
    expect(a.stats.kills).toBe(1)
    expect(b.stats.kills).toBe(0)
  })

  it('交差记一笔悬赏', () => {
    const { room, p } = setup()
    p.x = BOARD.x
    p.y = BOARD.y
    handleBountyTake(room, 'p1', 'zhuyeqing')
    p.bounty!.killed = bountyOf('zhuyeqing')!.need
    handleBountyClaim(room, 'p1')
    expect(p.stats.bounties).toBe(1)
  })

  it('没打够就交差不记', () => {
    const { room, p } = setup()
    p.x = BOARD.x
    p.y = BOARD.y
    handleBountyTake(room, 'p1', 'zhuyeqing')
    handleBountyClaim(room, 'p1')
    expect(p.stats.bounties).toBe(0)
  })

  it('卖东西不记击杀 —— 记账只在该记的地方发生', () => {
    const { room, p } = setup()
    p.x = MERCHANT.x
    p.y = MERCHANT.y
    addItem(p, 'diaopi', 1)
    handleShopSell(room, 'p1', 0, 1)
    expect(p.stats.kills).toBe(0)
  })
})

describe('rankPlayers', () => {
  const mk = (nickname: string, level: number, kills: number) => ({ nickname, level, kills })

  it('先按等级、同级按击杀 —— 只按等级的话满屏同级时顺序是随机的', () => {
    const out = rankPlayers([mk('丙', 3, 10), mk('甲', 5, 1), mk('乙', 3, 40)])
    expect(out.map((p) => p.nickname)).toEqual(['甲', '乙', '丙'])
  })

  it('不改原数组 —— 传进来的是快照里那一份，就地排序会打乱渲染顺序', () => {
    const list = [mk('甲', 1, 0), mk('乙', 9, 0)]
    rankPlayers(list)
    expect(list[0].nickname).toBe('甲')
  })

  it('按组队页拼接真实快照：同昵称同分仍保留角色 id、职业、稳定顺序和本人身份', () => {
    const room = new Room()
    const me = newPlayer('p1', '同名', 'jianshi', room.map)
    const a = newPlayer('p2', '同名', 'youxia', room.map)
    const leader = newPlayer('p3', '先行者', 'haojie', room.map)
    const b = newPlayer('p4', '同名', 'yinyangshi', room.map)
    for (const p of [me, a, leader, b]) {
      p.level = 10
      p.stats.kills = 30
      room.addPlayer(p, ctx(p.id))
    }
    leader.level = 11
    leader.stats.kills = 0
    const world = buildWorld(room)
    const self = buildSelf(room, me.id)
    const others = world.players.filter((p) => p.id !== me.id).map((p) => ({
      id: p.id, nickname: p.nickname, cls: p.cls, level: p.level, kills: p.kills,
    }))
    // Menu.renderParty 把 others 放前、自己放最后；同分时应保留这个顺序。
    const rows = [
      ...others,
      { id: me.id, nickname: me.nickname, cls: me.cls, level: me.level, kills: self.stats.kills },
    ]
    const beforeWorld = structuredClone(world)
    const beforeRows = structuredClone(rows)
    for (const p of world.players) Object.freeze(p)
    Object.freeze(world.players)
    for (const row of rows) Object.freeze(row)
    Object.freeze(rows)

    const ranked = rankPlayers(rows)
    expect(ranked.map((p) => ({ id: p.id, cls: p.cls }))).toEqual([
      { id: leader.id, cls: 'haojie' },
      { id: a.id, cls: 'youxia' },
      { id: b.id, cls: 'yinyangshi' },
      { id: me.id, cls: 'jianshi' },
    ])
    expect(ranked.filter((p) => p.id === me.id)).toHaveLength(1)
    expect(ranked.find((p) => p.id === me.id)).toBe(rows[rows.length - 1])
    for (const row of ranked) expect(row).toBe(rows.find((p) => p.id === row.id))
    expect(ranked).not.toBe(rows)
    expect(rows).toEqual(beforeRows)
    expect(world).toEqual(beforeWorld)
  })

  it('空名单不炸', () => {
    expect(rankPlayers([])).toEqual([])
  })

  it('非有限等级或击杀按 0 处理，不把排序变成 NaN 顺序', () => {
    const mk = (nickname: string, level: number, kills: number) => ({ nickname, level, kills })
    const out = rankPlayers([mk('坏', NaN, 99), mk('好', 1, 0)])
    expect(out.map((p) => p.nickname)).toEqual(['好', '坏'])
  })

  it('非数组与非有限进度不炸、不破坏排序', () => {
    // 旧代码对 null 直接抛 TypeError（展开运算符不能作用于 null）。
    expect(rankPlayers(null as any)).toEqual([])
    expect(rankPlayers(undefined as any)).toEqual([])
    const rows = [
      { nickname: '甲', level: NaN, kills: 5 },
      { nickname: '乙', level: 2, kills: NaN },
    ]
    const out = rankPlayers(rows as any)
    expect(out).toHaveLength(2)
    // 非有限值按 0 处理，乙（2 级）排在甲（0 级）前面。
    expect(out[0].nickname).toBe('乙')
  })
})

describe('战绩存档', () => {
  let store: Store | null = null

  it('原样读回', () => {
    store = new Store(':memory:')
    const stats = { kills: 42, elites: 3, deaths: 7, bounties: 5 }
    store.save('t', {
      nickname: '甲', cls: 'jianshi', level: 3, exp: 0, hp: 10, wuzhu: 0,
      inventory: [], equipped: { weapon: null, armor: null, accessory: null },
      bounty: null, stats, visited: ['cun'],
    })
    expect(store.load('t')!.stats).toEqual(stats)
    store.close()
  })

  it('那一列坏了退化成全 0 —— 战绩是外部输入，坏了不该让角色读不出来', () => {
    expect(parseStats('{ 这不是 json')).toEqual(emptyStats())
    expect(parseStats(undefined)).toEqual(emptyStats())
    expect(parseStats('[1,2]')).toEqual(emptyStats())
  })

  it('负数与小数一律当 0 —— 存档被改过也不该出现「击杀 −5」', () => {
    expect(parseStats(JSON.stringify({ kills: -5, deaths: 1.5 })))
      .toEqual({ ...emptyStats(), kills: 0, deaths: 0 })
  })

  it('缺字段的按 0 补 —— 加一项统计不能让老存档整个作废', () => {
    expect(parseStats(JSON.stringify({ kills: 9 }))).toEqual({ ...emptyStats(), kills: 9 })
  })

  it('超出安全整数与负零都不进战绩 —— 1e21 与 -0 一律退回 0', () => {
    expect(parseStats(JSON.stringify({ kills: 1e21 }))).toEqual(emptyStats())
    expect(parseStats(JSON.stringify({ kills: 9007199254740993 }))).toEqual(emptyStats())
    expect(parseStats('{"kills":-0}')).toEqual(emptyStats())
    expect(Object.is(parseStats('{"kills":-0}').kills, 0)).toBe(true)
    expect(parseStats('{"kills":9007199254740991}').kills).toBe(9007199254740991)
  })
})
