import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob, rollDrops } from '../server/spawner'
import { killMob } from '../server/combatResolve'
import { runTick } from '../server/loop'
import { addItem, countOf } from '../server/inventory'
import {
  attachConnection, handleGather, handlePickup, handleShopBuy, handleShopSell,
} from '../server/net'
import { FakeWebSocket, join } from './net.testkit'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import {
  INVENTORY_SLOTS, DROP_TTL_S, PICKUP_RANGE, PLAYER_RESPAWN_S,
} from '../shared/constants'
import { blocked } from '../shared/map'
import { GATHER_NODES } from '../shared/gather'
import { MERCHANT } from '../shared/npc'
import type { ServerMsg } from '../shared/protocol'
import type { ClassId, ItemId, PlayerState } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup(cls: ClassId = 'jianshi') {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  const m = newMob(MOB_SPAWNS[0])
  room.mobs.set(m.id, m)
  return { room, p, m }
}

/**
 * 在玩家身边 dx px 处放一个掉落物。
 * y 必须跟玩家同高——拾取判定用的是圆形距离，不是只看 x。
 *
 * ownerId 默认 null（无主）：这一批老断言测的是**手动**拾取，
 * 而手动拾取不看归属，谁都能捡。自动拾取那一组自己传 ownerId。
 */
function dropNear(
  room: Room, p: PlayerState, dx: number, itemId: ItemId,
  count = 1, ownerId: string | null = null,
): string {
  const id = room.nextDropId()
  room.drops.set(id, { id, itemId, count, x: p.x + dx, y: p.y, ttl: DROP_TTL_S, ownerId })
  return id
}

const FILLERS: ItemId[] = [
  'jinchuangyao', 'xiaoducang', 'qingshedan', 'dongwupi',
  'diaopi', 'huichengfu', 'mj_bawangfu', 'mj_kuangyanyong',
]

describe('rollDrops', () => {
  it('rand 恒为 0 时，所有条目都中', () => {
    const out = rollDrops('zhuyeqing', () => 0)
    const ids = out.map((d) => d.itemId)
    expect(ids).toEqual(MOBS.zhuyeqing.drops.map((d) => d.itemId))
  })

  it('rand 恒为 0.99 时，只有 100% 的五铢中', () => {
    const out = rollDrops('zhuyeqing', () => 0.99)
    expect(out).toHaveLength(1)
    expect(out[0].itemId).toBe('wuzhu')
  })

  it('五铢数量落在配置区间内', () => {
    for (const r of [0, 0.5, 0.999]) {
      const wuzhu = rollDrops('hongdiao', () => r).find((d) => d.itemId === 'wuzhu')!
      expect(wuzhu.count).toBeGreaterThanOrEqual(20)
      expect(wuzhu.count).toBeLessThanOrEqual(40)
    }
  })

  it('非货币物品数量恒为 1', () => {
    for (const d of rollDrops('xiaomihou', () => 0)) {
      if (d.itemId !== 'wuzhu') expect(d.count).toBe(1)
    }
  })

  it('退化的随机源返回 1 时数量夹回 max，不超出表', () => {
    // 判定与数量各消费一次 rand：判定给 0（全中），数量给 1（顶满再多一档）
    const seq = [0, 1]
    let i = 0
    const out = rollDrops('zhuyeqing', () => seq[(i++) % 2])
    const wuzhu = out.find((d) => d.itemId === 'wuzhu')!
    // min 10 max 20：不夹的话是 10 + floor(1 * 11) = 21
    expect(wuzhu.count).toBe(20)
    for (const d of out) {
      if (d.itemId === 'wuzhu') continue
      expect(d.count).toBe(1)
    }
  })

  it('注入的 rand 返回负数时数量不低于 min —— 只夹上界会产出 0 或负掉落', () => {
    const seq = [0, -1]
    let i = 0
    const out = rollDrops('zhuyeqing', () => seq[(i++) % 2])
    for (const d of out) expect(d.count).toBeGreaterThan(0)
    const wuzhu = out.find((d) => d.itemId === 'wuzhu')!
    expect(wuzhu.count).toBeGreaterThanOrEqual(10)
  })

  it('注入的 rand 产出 NaN 时不产生 NaN 数量的掉落 —— NaN 进背包会污染库存', () => {
    // 只让第二声 rand（第一件的数量）返回 NaN；其余调用都命中且给出合法数量。
    // 当前实现 raw = min + floor(NaN * n) = NaN，夹逼也救不回来，
    // 那件东西就成了 NaN 数量；修好后只丢掉那一件，其余照常掉。
    let calls = 0
    const out = rollDrops('zhuyeqing', () => (++calls === 2 ? NaN : 0))
    expect(out.length).toBeGreaterThan(0)
    for (const d of out) expect(Number.isFinite(d.count)).toBe(true)
  })

  it('未知怪类型一分不掉，不抛错', () => {
    expect(rollDrops('ghost' as never, () => 0)).toEqual([])
  })

  it('原型链上的名字同样一分不掉，不抛错', () => {
    for (const bad of ['toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf']) {
      expect(rollDrops(bad as never, () => 0)).toEqual([])
    }
  })

  it('精英五铢吃三倍且表滚两遍，普通怪不滚装备表', () => {
    const elite = rollDrops('hongdiao', () => 0, true)
    const wuzhu = elite.filter((d) => d.itemId === 'wuzhu')
    // min 20 max 40：rand 0 取 min，× ELITE.wuzhu(3) = 60；滚两遍所以两条
    expect(wuzhu).toHaveLength(2)
    for (const w of wuzhu) expect(w.count).toBe(60)
    // 装备表只归精英
    expect(elite.some((d) => d.itemId === 'tiejian')).toBe(true)

    const normal = rollDrops('hongdiao', () => 0, false)
    expect(normal.filter((d) => d.itemId === 'wuzhu')).toHaveLength(1)
    expect(normal[0].count).toBe(20)
    expect(normal.some((d) => d.itemId === 'tiejian')).toBe(false)
  })
})

describe('击杀生成掉落', () => {
  it('怪死后地上出现掉落物，带 40 秒 ttl', () => {
    const { room, m } = setup()
    killMob(room, m, 'p1', () => 0)
    expect(room.drops.size).toBe(MOBS.zhuyeqing.drops.length)
    for (const d of room.drops.values()) expect(d.ttl).toBe(DROP_TTL_S)
    expect(room.events.some((e) => e.type === 'drop')).toBe(true)
  })

  it('多件掉落撒开，没有两件叠在同一个点上', () => {
    const { room, m } = setup()
    killMob(room, m, 'p1', () => 0)
    const ds = [...room.drops.values()]
    expect(ds.length).toBeGreaterThan(1)
    const spots = new Set(ds.map((d) => `${d.x.toFixed(3)},${d.y.toFixed(3)}`))
    expect(spots.size).toBe(ds.length)
  })

  it('撒开后仍在拾取距离内 —— 站在死亡点上一件都不会漏', () => {
    const { room, m } = setup()
    const cx = m.x
    const cy = m.y
    killMob(room, m, 'p1', () => 0)
    for (const d of room.drops.values()) {
      expect(Math.hypot(d.x - cx, d.y - cy)).toBeLessThan(PICKUP_RANGE)
    }
  })

  it('只掉一件时留在死亡点原地', () => {
    const { room, m } = setup()
    // rand 恒 0.99：只有 100% 的五铢会中
    killMob(room, m, 'p1', () => 0.99)
    const [d] = [...room.drops.values()]
    expect(d.x).toBe(m.x)
    expect(d.y).toBe(m.y)
  })

  it('落点不会撒进障碍里 —— 捡不到的东西等于没掉', () => {
    const { room, m } = setup()
    // 贴着中心村一栈房子的右墙死。obstacles[0] 是 (1024,1030) 的 120x74 矩形，
    // 站在右墙外 8px，撒一圈必然有几个点落在墙里
    m.x = 1152
    m.y = 1060
    expect(blocked(room.map, m.x, m.y, 1)).toBe(false)
    killMob(room, m, 'p1', () => 0)
    for (const d of room.drops.values()) {
      expect(blocked(room.map, d.x, d.y, 1)).toBe(false)
    }
  })

  it('drop 事件里的坐标和地上那件东西一致', () => {
    const { room, m } = setup()
    killMob(room, m, 'p1', () => 0)
    for (const e of room.events) {
      if (e.type !== 'drop') continue
      const d = room.drops.get(e.dropId)!
      expect([e.x, e.y]).toEqual([d.x, d.y])
    }
  })
})

describe('addItem', () => {
  it('五铢不占背包格，直接进货币', () => {
    const { p } = setup()
    expect(addItem(p, 'wuzhu', 25)).toBe(true)
    expect(p.wuzhu).toBe(25)
    expect(p.inventory).toHaveLength(0)
  })

  it('可堆叠物品合并到同一格', () => {
    const { p } = setup()
    addItem(p, 'jinchuangyao', 1)
    addItem(p, 'jinchuangyao', 2)
    expect(p.inventory).toHaveLength(1)
    expect(countOf(p, 'jinchuangyao')).toBe(3)
  })

  it('背包满时新种类加不进去', () => {
    const { p } = setup()
    for (const id of FILLERS) expect(addItem(p, id, 1)).toBe(true)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    expect(addItem(p, 'mj_zhenyuanruti', 1)).toBe(false)
  })

  it('背包满但物品可堆叠时仍能加', () => {
    const { p } = setup()
    for (const id of FILLERS) addItem(p, id, 1)
    expect(addItem(p, 'jinchuangyao', 1)).toBe(true)
    expect(countOf(p, 'jinchuangyao')).toBe(2)
  })
})

describe('拾取', () => {
  it('范围内可拾取，掉落物消失', () => {
    const { room, p } = setup()
    const id = dropNear(room, p, 10, 'jinchuangyao')
    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(false)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
  })

  it('超出拾取距离则失败，掉落物留在原地', () => {
    const { room, p } = setup()
    const id = dropNear(room, p, PICKUP_RANGE + 200, 'jinchuangyao')
    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(true)
    expect(countOf(p, 'jinchuangyao')).toBe(0)
  })

  it('不存在的掉落物 id 不会崩', () => {
    const { room, p } = setup()
    expect(() => handlePickup(room, p.id, '不存在')).not.toThrow()
  })

  it('背包满时拾取失败并收到提示', () => {
    const { room, p } = setup()
    for (const id of FILLERS) addItem(p, id, 1)
    const id = dropNear(room, p, 10, 'mj_zhenyuanruti')
    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(true)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('背包已满'))).toBe(true)
  })
})

describe('掉落归属', () => {
  it('掉落记下击杀者 —— 自动拾取只认这一个字段', () => {
    const { room, m } = setup()
    killMob(room, m, 'p1', () => 0)
    for (const d of room.drops.values()) expect(d.ownerId).toBe('p1')
  })

  it('没有击杀者（DoT 打死、lastHitBy 是空串）时无主', () => {
    const { room, m } = setup()
    killMob(room, m, '', () => 0)
    for (const d of room.drops.values()) expect(d.ownerId).toBeNull()
  })

  it('断线时清掉掉落上的旧 playerId，重登换了 id 也能用手捡走', () => {
    const { room, p } = setup()
    const id = dropNear(room, p, 10, 'jinchuangyao', 1, p.id)
    expect(room.drops.get(id)!.ownerId).toBe(p.id)

    room.removePlayer(p.id)

    // ownerId 是连接期的 playerId。重登换了新 id，autoPickup 永远认不出
    // 这件东西；清成无主后至少谁走近按 C 都能捡（见 loop.ts 的自动拾取守卫）
    expect(room.drops.get(id)!.ownerId).toBeNull()
  })

  it('重登后同一凭据的掉落重新归自己，下一 tick 自动进包 —— 只清 ownerId 救不了自动拾取', () => {
    const room = new Room()
    const ws1 = new FakeWebSocket()
    attachConnection(room, ws1 as any)
    join(ws1, { nickname: '甲', token: 'token-A' })
    const first = ws1.last() as { t: string; playerId: string; token: string }
    expect(first.t).toBe('welcome')
    const oldId = first.playerId
    const p1 = room.players.get(oldId)!
    const dropId = dropNear(room, p1, 10, 'jinchuangyao', 1, oldId)
    expect(room.drops.get(dropId)!.ownerId).toBe(oldId)

    // 断线：旧 playerId 连同连接一起消失，掉落被清成无主
    ws1.emit('close')
    expect(room.players.has(oldId)).toBe(false)
    expect(room.drops.get(dropId)!.ownerId).toBeNull()

    // 同一 token 重登拿到新 playerId；人还在原地（出生点），正踩在那件掉落旁边
    const ws2 = new FakeWebSocket()
    attachConnection(room, ws2 as any)
    join(ws2, { nickname: '甲', token: 'token-A' })
    const second = ws2.last() as { t: string; playerId: string }
    const newId = second.playerId
    expect(newId).not.toBe(oldId)
    const p2 = room.players.get(newId)!

    runTick(room)

    // 真正用户可见的失败：东西该自己进包、地上那件该消失。
    // 只把 ownerId 清成 null 时 autoPickup 会 `if (!d.ownerId) continue` 跳过它，
    // 于是东西永远躺在地上 —— 这正是被 falsify 的那个「修复」漏掉的半截。
    expect(room.drops.has(dropId)).toBe(false)
    expect(countOf(p2, 'jinchuangyao')).toBe(1)
  })
})

describe('自动拾取', () => {
  it('拥有者站在范围内，下一 tick 东西自己进包、地上那件消失、推了 pickup 事件', () => {
    const { room, p } = setup()
    const id = dropNear(room, p, 10, 'jinchuangyao', 1, p.id)
    const seen: string[] = []
    // 事件走广播，而广播只序列化一次、发的是 sendRaw（见 server/room.ts）
    room.clients.get(p.id)!.sendRaw = (json) => {
      const msg = JSON.parse(json) as ServerMsg
      if (msg.t === 'events') {
        for (const ev of msg.evs) if (ev.type === 'pickup') seen.push(ev.dropId)
      }
    }

    runTick(room)

    expect(room.drops.has(id)).toBe(false)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
    expect(seen).toContain(id)
  })

  it('拥有者在范围外就不捡 —— 距离规则和手动那条一模一样', () => {
    const { room, p } = setup()
    const id = dropNear(room, p, PICKUP_RANGE + 50, 'jinchuangyao', 1, p.id)
    runTick(room)
    expect(room.drops.has(id)).toBe(true)
    expect(countOf(p, 'jinchuangyao')).toBe(0)
  })

  it('别人的掉落不会被路过的人自动捡走', () => {
    const { room, p } = setup()
    const other = newPlayer('p2', '乙', 'haojie', room.map)
    other.x = p.x
    other.y = p.y
    room.addPlayer(other, ctx('p2'))
    // 东西是 p2 打死的，p1 正踩在上面
    const id = dropNear(room, p, 0, 'jinchuangyao', 1, 'p2')
    // p2 挪到远处，确保不是他自己捡走的
    other.x = p.x + 1000

    runTick(room)

    expect(room.drops.has(id)).toBe(true)
    expect(countOf(p, 'jinchuangyao')).toBe(0)
  })

  it('队友的掉落算自己的 —— 组队打怪不用互相报「你捡还是我捡」', () => {
    const { room, p } = setup()
    const mate = newPlayer('p2', '乙', 'haojie', room.map)
    mate.x = p.x + 1000
    room.addPlayer(mate, ctx('p2'))
    expect(room.joinParty('p2', 'p1')).toBe(true)

    const id = dropNear(room, p, 10, 'jinchuangyao', 1, 'p2')
    runTick(room)

    expect(room.drops.has(id)).toBe(false)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
  })

  it('无主掉落谁都不自动捡，手动 C 照旧能捡', () => {
    const { room, p } = setup()
    const id = dropNear(room, p, 10, 'jinchuangyao')
    runTick(room)
    expect(room.drops.has(id)).toBe(true)

    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(false)
  })

  it('背包满时东西留在地上，且**不**刷「背包已满」—— 每 tick 一条就是刷屏', () => {
    const { room, p } = setup()
    for (const fid of FILLERS) addItem(p, fid, 1)
    const id = dropNear(room, p, 10, 'mj_zhenyuanruti', 1, p.id)

    for (let i = 0; i < 5; i++) runTick(room)

    expect(room.drops.has(id)).toBe(true)
    expect(room.events.some((e) => e.type === 'notice')).toBe(false)
  })

  it('五铢照样自动进钱袋（不占格子，背包满也拦不住）', () => {
    const { room, p } = setup()
    for (const fid of FILLERS) addItem(p, fid, 1)
    dropNear(room, p, 10, 'wuzhu', 25, p.id)

    runTick(room)

    expect(p.wuzhu).toBe(25)
    expect(room.drops.size).toBe(0)
  })

  it('死人不自动捡 —— 躺在地上不该把脚下的东西吸进包里', () => {
    const { room, p } = setup()
    p.dead = true
    // respawn 不给的话本 tick 的 stepPlayer 立刻把人复活了（见 sim.ts 的死亡分支）
    p.respawn = PLAYER_RESPAWN_S
    const id = dropNear(room, p, 10, 'jinchuangyao', 1, p.id)
    runTick(room)
    expect(room.drops.has(id)).toBe(true)
  })

  it('多件掉落一 tick 全部收走 —— 打死一只怪站着别动就该干净', () => {
    const { room, p, m } = setup()
    m.x = p.x
    m.y = p.y
    killMob(room, m, p.id, () => 0)
    expect(room.drops.size).toBeGreaterThan(1)

    runTick(room)

    expect(room.drops.size).toBe(0)
  })
})

/**
 * 「秘籍解锁技能」这一组第 2 轮整个改掉了：招式改成按等级解锁，
 * 秘籍降级成普通材料。原来那三条断言的是 learn 事件与「本职业/别职业」
 * 的分支，那套逻辑连同 learn 协议字段一起删了。
 */
describe('秘籍降级成普通材料', () => {
  it('本职业秘籍照常进背包，不再被消耗、也不发任何事件', () => {
    const { room, p } = setup('jianshi')
    const id = dropNear(room, p, 0, 'mj_jiandangbahuang')

    handlePickup(room, p.id, id)

    expect(countOf(p, 'mj_jiandangbahuang')).toBe(1)
    expect(room.drops.has(id)).toBe(false)
    // 只该有拾取本身，没有 learn（那个事件已删）也没有提示
    expect(room.events.filter((e) => e.type === 'notice')).toHaveLength(0)
  })

  it('别职业的秘籍也一样进背包，不再提示「非本职业」', () => {
    const { room, p } = setup('jianshi')
    const id = dropNear(room, p, 0, 'mj_kuangyanyong')

    handlePickup(room, p.id, id)

    expect(countOf(p, 'mj_kuangyanyong')).toBe(1)
    expect(room.events.filter((e) => e.type === 'notice')).toHaveLength(0)
  })

  it('同一本捡两次会叠成两件 —— 它现在就是普通材料', () => {
    const { room, p } = setup('jianshi')
    handlePickup(room, p.id, dropNear(room, p, 0, 'mj_jiandangbahuang'))
    handlePickup(room, p.id, dropNear(room, p, 0, 'mj_jiandangbahuang'))
    expect(countOf(p, 'mj_jiandangbahuang')).toBe(2)
  })
})

describe('回归：tick 之间产生的事件必须能广播出去', () => {
  it('runTick 在广播之后才清空 events，不吞掉 WS 回调里 push 的事件', async () => {
    const { runTick } = await import('../server/loop')
    const { room, p } = setup('jianshi')

    // 模拟 WS 回调：在两个 tick 之间把背包塞满再拾取，事件此刻进 room.events。
    // 原来这里用的是 learn 事件，第 2 轮删掉了，改用「背包已满」这条 notice ——
    // 它同样是在 tick 之间由 WS 回调 push 的
    for (const id of FILLERS) addItem(p, id, 1)
    const id = dropNear(room, p, 0, 'mj_jiandangbahuang')
    handlePickup(room, p.id, id)
    expect(room.events.some((e) => e.type === 'notice')).toBe(true)

    const broadcast: string[] = []
    room.clients.get(p.id)!.sendRaw = (json) => {
      const msg = JSON.parse(json) as ServerMsg
      if (msg.t === 'events') broadcast.push(...msg.evs.map((e) => e.type))
    }

    runTick(room)

    expect(broadcast).toContain('notice')
    expect(room.events).toHaveLength(0)
  })
})

describe('非有限坐标不穿过距离守卫', () => {
  it('玩家坐标 NaN 时采集被拒，不进冷却也不进包', () => {
    const { room, p } = setup('jianshi')
    const node = GATHER_NODES[0]
    const before = countOf(p, node.item)
    p.x = NaN
    handleGather(room, p.id, node.id)
    expect(countOf(p, node.item)).toBe(before)
    expect(room.gatherCd.has(node.id)).toBe(false)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('太远'))).toBe(true)
  })

  it('玩家坐标 NaN 时手动拾取判远，掉落留在原地', () => {
    const { room, p } = setup('jianshi')
    const id = room.nextDropId()
    room.drops.set(id, {
      id, itemId: 'dongwupi', count: 1,
      x: room.map.spawnX, y: room.map.spawnY, ttl: DROP_TTL_S, ownerId: null,
    })
    p.x = NaN
    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(true)
    expect(countOf(p, 'dongwupi')).toBe(0)
  })

  it('货郎买入认不出原型键，原型键不把五铢算成 NaN', () => {
    const { room, p } = setup('jianshi')
    p.x = MERCHANT.x
    p.y = MERCHANT.y
    p.wuzhu = 1000
    handleShopBuy(room, p.id, 'toString' as 'jinchuangyao', 1)
    expect(p.wuzhu).toBe(1000)
    expect(p.inventory.some((s) => s.itemId === ('toString' as never))).toBe(false)
    expect(Number.isFinite(p.wuzhu)).toBe(true)
  })

  it('货郎卖出原型键不把五铢算成 NaN，也不吞掉格子', () => {
    const { room, p } = setup('jianshi')
    p.x = MERCHANT.x
    p.y = MERCHANT.y
    p.wuzhu = 1000
    p.inventory.push({ itemId: 'toString' as never, count: 2 })
    handleShopSell(room, p.id, 0, 1)
    expect(p.wuzhu).toBe(1000)
    expect(p.inventory[0].count).toBe(2)
    expect(Number.isFinite(p.wuzhu)).toBe(true)
  })
})
