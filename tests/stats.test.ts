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

  it('空名单不炸', () => {
    expect(rankPlayers([])).toEqual([])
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
})
