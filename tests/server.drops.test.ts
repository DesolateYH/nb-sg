import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob, rollDrops } from '../server/spawner'
import { killMob } from '../server/combatResolve'
import { addItem, countOf } from '../server/inventory'
import { handlePickup } from '../server/net'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { INVENTORY_SLOTS, DROP_TTL_S, PICKUP_RANGE } from '../shared/constants'
import type { ClassId, ItemId, PlayerState } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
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
 */
function dropNear(room: Room, p: PlayerState, dx: number, itemId: ItemId, count = 1): string {
  const id = room.nextDropId()
  room.drops.set(id, { id, itemId, count, x: p.x + dx, y: p.y, ttl: DROP_TTL_S })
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
})

describe('击杀生成掉落', () => {
  it('怪死后地上出现掉落物，带 40 秒 ttl', () => {
    const { room, m } = setup()
    killMob(room, m, 'p1', () => 0)
    expect(room.drops.size).toBe(MOBS.zhuyeqing.drops.length)
    for (const d of room.drops.values()) {
      expect(d.ttl).toBe(DROP_TTL_S)
      expect(d.x).toBe(m.x)
    }
    expect(room.events.some((e) => e.type === 'drop')).toBe(true)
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

describe('秘籍解锁技能', () => {
  it('拾取本职业秘籍解锁技能，秘籍被消耗', () => {
    const { room, p } = setup('jianshi')
    const id = dropNear(room, p, 0, 'mj_jiandangbahuang')

    handlePickup(room, p.id, id)

    expect(p.hasSkill).toBe(true)
    expect(countOf(p, 'mj_jiandangbahuang')).toBe(0)
    expect(room.events.some((e) => e.type === 'learn' && e.skillName === '剑荡八荒')).toBe(true)
  })

  it('拾取别职业的秘籍进背包但不解锁，并提示', () => {
    const { room, p } = setup('jianshi')
    const id = dropNear(room, p, 0, 'mj_kuangyanyong')

    handlePickup(room, p.id, id)

    expect(p.hasSkill).toBe(false)
    expect(countOf(p, 'mj_kuangyanyong')).toBe(1)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('非本职业'))).toBe(true)
  })

  it('已学会技能后再捡到同一本，进背包不重复触发', () => {
    const { room, p } = setup('jianshi')
    p.hasSkill = true
    const id = dropNear(room, p, 0, 'mj_jiandangbahuang')

    handlePickup(room, p.id, id)

    expect(countOf(p, 'mj_jiandangbahuang')).toBe(1)
    expect(room.events.filter((e) => e.type === 'learn')).toHaveLength(0)
  })
})

describe('回归：tick 之间产生的事件必须能广播出去', () => {
  it('runTick 在广播之后才清空 events，不吞掉 WS 回调里 push 的事件', async () => {
    const { runTick } = await import('../server/loop')
    const { room, p } = setup('jianshi')

    // 模拟 WS 回调：在两个 tick 之间拾取，事件此刻进 room.events
    const id = dropNear(room, p, 0, 'mj_jiandangbahuang')
    handlePickup(room, p.id, id)
    expect(room.events.some((e) => e.type === 'learn')).toBe(true)

    const broadcast: string[] = []
    room.clients.get(p.id)!.send = (msg) => {
      if (msg.t === 'event') broadcast.push(msg.ev.type)
    }

    runTick(room)

    expect(broadcast).toContain('learn')
    expect(room.events).toHaveLength(0)
  })
})
