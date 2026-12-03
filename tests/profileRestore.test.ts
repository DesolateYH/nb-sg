import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { attachConnection } from '../server/net'
import { Store, type SavedProfile } from '../server/persistence'
import { profileOf, restoreProfile } from '../shared/domain/player/profile'
import { maxHpFor } from '../shared/classes'
import { equipBonus } from '../shared/equip'
import { HOME_STATION } from '../shared/waystation'
import { expToNext } from '../shared/constants'
import { grantExp } from '../server/combatResolve'
import { FakeWebSocket, join } from './net.testkit'

const MAP = new Room().map

/** 一个练过的 3 级剑侍：装备、背包、悬赏、战绩、驿站都有内容 */
const TRAINED: SavedProfile = {
  nickname: '赵子龙',
  cls: 'jianshi',
  level: 3,
  exp: 120,
  hp: 190,
  wuzhu: 456,
  inventory: [
    { itemId: 'jinchuangyao', count: 2 },
    { itemId: 'dongwupi', count: 7 },
  ],
  equipped: { weapon: 'tiejian', armor: 'bujia', accessory: null },
  bounty: { id: 'zhuyeqing', killed: 3 },
  stats: { kills: 12, elites: 1, deaths: 2, bounties: 3 },
  visited: ['cun', 'xigu2'],
  homestead: { buildings: [{ id: 'zhuzhai', gx: 4, gy: 4, level: 1 }], expansions: 0 },
}

function fresh(cls = TRAINED.cls) {
  return newPlayer('p1', '赵子龙', cls, MAP)
}

describe('restoreProfile 的恢复顺序', () => {
  it('穿着布甲、存档记着 190/190 的 3 级剑侍重登还是 190/190', () => {
    // 先按 maxHpFor(cls, level) 夹一次血、再补装备那份上限的写法会只剩 160：
    // 布甲那 6 点体质换来的 30 点上限在夹血那一刻还不存在
    expect(maxHpFor('jianshi', 3)).toBe(160)
    const p = fresh()
    restoreProfile(p, TRAINED)
    expect(p.maxHp).toBe(190)
    expect(p.hp).toBe(190)
  })

  it('受伤的角色带着伤进来，不会被顺手治好也不会被夹低', () => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, hp: 77 })
    expect(p.hp).toBe(77)
    expect(p.maxHp).toBe(190)
  })

  it('存档的血超过当前上限时夹到上限 —— 穿着甲存 190、脱了甲再登的情形', () => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, equipped: { weapon: null, armor: null, accessory: null } })
    expect(p.maxHp).toBe(160)
    expect(p.hp).toBe(160)
  })

  it('死着断线的角色重登回满，不是一进来就倒在原地', () => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, hp: 0 })
    expect(p.hp).toBe(190)
  })

  it('非数值生命恢复为含装备的满血，不把 NaN 生命带进游戏', () => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, hp: NaN })
    expect(p.hp).toBe(190)
    expect(Number.isFinite(p.hp)).toBe(true)
  })

  it('有限的受伤生命保留小数，不因坏生命校验而取整', () => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, hp: 77.5 })
    expect(p.hp).toBe(77.5)
  })

  it('踏勘过的驿站要恢复 —— 丢了没有任何补回来的途径', () => {
    const p = fresh()
    restoreProfile(p, TRAINED)
    expect(p.visited).toEqual(['cun', 'xigu2'])
  })

  it('restoreProfile 保底含中心村 —— 领域层自己守住「连家都传不回去」这条', () => {
    // 玩家一出生就站在中心村，存档里没有它不该导致传送页连家都回不去。
    // 这条规则原来只在 Store.parseVisited（适配层）里兜，
    // 而 restoreProfile 才是「存档进角色」的领域入口 —— 它得自己守住
    const p = fresh()
    restoreProfile(p, { ...TRAINED, visited: ['xigu2'] })
    expect(p.visited).toEqual([HOME_STATION, 'xigu2'])
  })

  it('恢复出来的角色不和那份存档共用容器', () => {
    const saved: SavedProfile = { ...TRAINED, inventory: [{ itemId: 'jinchuangyao', count: 2 }] }
    const p = fresh()
    restoreProfile(p, saved)
    p.inventory.push({ itemId: 'dongwupi', count: 1 })
    p.visited.push('guji1')
    p.equipped.accessory = 'yupei'
    p.stats.kills += 1
    // 共用的话，玩家进游戏后捡的每一件东西都会倒灌回那份还躺在待保存表里的旧快照
    expect(saved.inventory).toHaveLength(1)
    expect(saved.visited).toEqual(['cun', 'xigu2'])
    expect(saved.equipped.accessory).toBeNull()
    expect(saved.stats.kills).toBe(12)
  })
})

describe('restoreProfile 的容器字段', () => {
  it('背包 / 探索记录是 null 或非数组时退回空容器，不抛错也不漏掉中心村', () => {
    const p = fresh()
    expect(() => restoreProfile(p, {
      ...TRAINED, inventory: null as never, visited: null as never,
    })).not.toThrow()
    expect(p.inventory).toEqual([])
    expect(p.visited).toEqual(['cun'])

    const p2 = fresh()
    expect(() => restoreProfile(p2, {
      ...TRAINED, inventory: 'bad' as never, visited: 42 as never,
    })).not.toThrow()
    expect(p2.inventory).toEqual([])
    expect(p2.visited).toEqual(['cun'])
  })
})

describe('restoreProfile 的进度数值', () => {
  it.each([0, -3, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])('非法等级 %s 不进入角色状态', (level) => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, level })
    expect(p.level).toBe(1)
    expect(p.maxHp).toBe(maxHpFor(p.cls, 1, equipBonus(TRAINED.equipped)))
    // 原来这里断言 exp 仍是 120（保留「其余有效进度」）。但等级回退到 1 级之后，
    // 120 已经越过了 1 级的门槛（100）—— 见下面「巨型有限经验」那条：
    // 越门的经验会让 grantExp 的 while 按它连升。所以属于坏等级的那份进度
    // 要夹回新等级的合法区间，而不是原样留着。
    expect(p.exp).toBe(expToNext(1) - 1)
    expect(p.inventory).toEqual(TRAINED.inventory)
  })

  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])('非法经验与五铢 %s 单独回退为零', (value) => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, exp: value, wuzhu: value })
    expect(p.exp).toBe(0)
    expect(p.wuzhu).toBe(0)
    expect(p.level).toBe(TRAINED.level)
    expect(p.inventory).toEqual(TRAINED.inventory)
  })

  it('保留零值与安全整数上界，不对正常进度设新上限', () => {
    const p = fresh()
    restoreProfile(p, { ...TRAINED, exp: 0, wuzhu: Number.MAX_SAFE_INTEGER })
    expect(p.exp).toBe(0)
    expect(p.wuzhu).toBe(Number.MAX_SAFE_INTEGER)
    expect(p.level).toBe(TRAINED.level)
  })

  it('巨型有限经验读回时夹到门槛内 —— 否则 grantExp 的 while 循环会跑飞', () => {
    const store = new Store(':memory:')
    try {
      // 库里的 INTEGER 列存得下这个数，load 也原样读出来（仓储类型不等于运行时校验）
      store.save('huge-exp', { ...TRAINED, level: 3, exp: Number.MAX_SAFE_INTEGER })
      const saved = store.load('huge-exp')!
      expect(saved.exp).toBe(Number.MAX_SAFE_INTEGER)

      const room = new Room()
      const p = fresh()
      room.addPlayer(p, {
        id: p.id, token: 't', send: () => {}, sendRaw: () => {},
        inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
        inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
      })
      restoreProfile(p, saved)
      expect(p.exp).toBe(expToNext(3) - 1)
      // 夹住之后一次正常结算只升一级；不夹的话 while 要跑 3e13 次，
      // 每轮还往 room.events 推一条 levelup —— 先 OOM 再卡死
      grantExp(room, p.id, 1)
      expect(p.level).toBe(4)
      expect(p.exp).toBe(0)
    } finally {
      store.close()
    }
  })

  it('SQLite INTEGER 列读回的损坏数值也在恢复边界修复，保留其余角色进度', () => {
    const store = new Store(':memory:')
    try {
      store.save('bad-progress', { ...TRAINED, level: -2, exp: Infinity, wuzhu: -9 })
      const saved = store.load('bad-progress')!
      expect(saved.exp).toBe(Infinity)
      const p = fresh()
      restoreProfile(p, saved)
      expect([p.level, p.exp, p.wuzhu]).toEqual([1, 0, 0])
      expect(p.inventory).toEqual(TRAINED.inventory)
      expect(p.visited).toEqual(TRAINED.visited)
    } finally {
      store.close()
    }
  })
})

describe('profileOf 取下来的存档', () => {
  it('不和活着的角色共用容器 —— 断线那一刻取的「最终存档」不能跟着后面的操作变', () => {
    const p = fresh()
    restoreProfile(p, TRAINED)
    const snap = profileOf(p)
    p.inventory.push({ itemId: 'wuzhu', count: 9 })
    p.bounty = null
    p.visited.push('guji1')
    expect(snap.inventory).toHaveLength(2)
    expect(snap.bounty).toEqual({ id: 'zhuyeqing', killed: 3 })
    expect(snap.visited).toEqual(['cun', 'xigu2'])
  })

  it('和 restoreProfile 是一对 —— 存下去再恢复回来，进存档的字段一个不差', () => {
    const a = fresh()
    restoreProfile(a, TRAINED)
    const b = fresh()
    restoreProfile(b, profileOf(a))
    expect(profileOf(b)).toEqual(TRAINED)
  })
})

/**
 * 走真实的 join 分支跑一遍完整往返。只看 maxHp 不够 ——
 * 方案第 2.1 节复现出来的两个缺口（visited 全丢、血被夹低）都在 maxHp 之外。
 */
describe('断线重登的完整往返', () => {
  it('装备、生命、背包、悬赏、战绩、驿站都回来了', () => {
    const store = new Store(':memory:')
    const room = new Room({ repo: store })

    const first = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, first as any)
    join(first, { nickname: '赵子龙' })
    const token = (first.last() as { token: string }).token
    const id = (first.last() as { playerId: string }).playerId

    const p = room.players.get(id)!
    p.level = TRAINED.level
    p.exp = TRAINED.exp
    p.wuzhu = TRAINED.wuzhu
    p.inventory = TRAINED.inventory.map((s) => ({ ...s }))
    p.equipped = { ...TRAINED.equipped }
    p.bounty = { ...TRAINED.bounty! }
    p.stats = { ...TRAINED.stats }
    p.visited = [...TRAINED.visited]
    p.maxHp = maxHpFor(p.cls, p.level, equipBonus(p.equipped))
    p.hp = p.maxHp
    expect(p.hp).toBe(190)

    first.emit('close')
    expect(room.players.size).toBe(0)

    const again = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, again as any)
    join(again, { nickname: '赵子龙', token })
    const back = room.players.get((again.last() as { playerId: string }).playerId)!

    expect(back.level).toBe(3)
    expect(back.exp).toBe(120)
    expect(back.wuzhu).toBe(456)
    expect(back.equipped).toEqual(TRAINED.equipped)
    expect(back.hp).toBe(190)
    expect(back.maxHp).toBe(190)
    expect(back.inventory).toEqual(TRAINED.inventory)
    expect(back.bounty).toEqual(TRAINED.bounty)
    expect(back.stats).toEqual(TRAINED.stats)
    expect(back.visited).toEqual(TRAINED.visited)
    // 连接期的 id 每次重新生成，而库里那一列存的是凭据 —— 两个语义不能混
    expect(back.id).not.toBe(token)
    store.close()
  })

  it('受伤的角色重登带着伤 —— 190/190 那一条测不出「血被夹低」之外的问题', () => {
    const store = new Store(':memory:')
    const room = new Room({ repo: store })

    const first = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, first as any)
    join(first, { nickname: '赵子龙' })
    const token = (first.last() as { token: string }).token
    const p = room.players.get((first.last() as { playerId: string }).playerId)!
    p.level = 3
    p.equipped = { weapon: null, armor: 'bujia', accessory: null }
    p.maxHp = maxHpFor(p.cls, p.level, equipBonus(p.equipped))
    p.hp = 77
    first.emit('close')

    const again = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, again as any)
    join(again, { nickname: '赵子龙', token })
    const back = room.players.get((again.last() as { playerId: string }).playerId)!
    expect(back.hp).toBe(77)
    expect(back.maxHp).toBe(190)
    store.close()
  })
})
