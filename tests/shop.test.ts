import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleShopBuy, handleShopSell } from '../server/net'
import { addItem, countOf } from '../server/inventory'
import { INVENTORY_SLOTS, PLAYER_R } from '../shared/constants'
import { BAJUN_EAST, blocked, pathTo } from '../shared/map'
import { ITEMS } from '../shared/items'
import { BUYBACK, MERCHANT, NPC_RANGE, STOCK, isStockItem, nearNpc } from '../shared/npc'
import { parseClientMsg } from '../shared/protocol'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/** 默认把玩家摆在货郎脚边，测的是买卖本身而不是走过去 */
function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.x = MERCHANT.x
  p.y = MERCHANT.y
  return { room, p }
}

function noticed(room: Room, part: string): boolean {
  return room.events.some((e) => e.type === 'notice' && e.text.includes(part))
}

describe('价目表', () => {
  it('收购价一律低于出售价 —— 反过来的话在货郎面前反复买卖就能凭空印五铢，'
    + '这是整个经济唯一会被玩坏的地方', () => {
    for (const [id, price] of Object.entries(STOCK)) {
      const back = BUYBACK[id as keyof typeof BUYBACK]
      if (back === undefined) continue
      expect(back).toBeLessThan(price)
    }
  })

  it('价格全是正整数 —— 小数会让五铢出现分', () => {
    for (const v of [...Object.values(STOCK), ...Object.values(BUYBACK)]) {
      expect(Number.isInteger(v)).toBe(true)
      expect(v).toBeGreaterThan(0)
    }
  })

  it('货郎卖的都是用得上的东西 —— 消耗品或装备，卖材料给玩家没有意义', () => {
    for (const id of Object.keys(STOCK)) {
      expect(['consumable', 'equip']).toContain(ITEMS[id as keyof typeof ITEMS].kind)
    }
  })

  it('五铢自己不进任何一张表 —— 拿钱买钱是个死循环', () => {
    expect(STOCK).not.toHaveProperty('wuzhu')
    expect(BUYBACK).not.toHaveProperty('wuzhu')
  })

  it('三种怪的掉落物货郎都收 —— 打完一趟回来发现一半东西没人要，'
    + '那些材料就等于没有掉落', () => {
    for (const id of ['xiaoducang', 'qingshedan', 'dongwupi', 'diaopi'] as const) {
      expect(BUYBACK[id]).toBeGreaterThan(0)
    }
  })
})

describe('货郎站的地方', () => {
  it('不在障碍里 —— 站在墙里的 NPC 走不到，交易半径等于零', () => {
    expect(blocked(BAJUN_EAST, MERCHANT.x, MERCHANT.y, PLAYER_R)).toBe(false)
  })

  it('出生点一步就能走到 —— 新手第一次需要买药时不该先学会认路', () => {
    const path = pathTo(
      BAJUN_EAST, BAJUN_EAST.spawnX, BAJUN_EAST.spawnY, MERCHANT.x, MERCHANT.y,
    )
    expect(path.length).toBeGreaterThan(0)
    // 直视可达：A* 绕路的话说明中间隔着院墙
    expect(path).toHaveLength(1)
  })

  it('在中心村里 —— 摆到村外的话「回城补给」这条动线就断了', () => {
    const d = Math.hypot(MERCHANT.x - BAJUN_EAST.spawnX, MERCHANT.y - BAJUN_EAST.spawnY)
    expect(d).toBeLessThan(200)
  })

  it('交易半径盖得住出生点旁边一小圈，但盖不到整个村 —— '
    + '盖住出生点的话一复活就自动开着商店', () => {
    expect(nearNpc(MERCHANT, BAJUN_EAST.spawnX, BAJUN_EAST.spawnY)).toBe(false)
  })
})

describe('nearNpc', () => {
  it('站在脚边算', () => {
    expect(nearNpc(MERCHANT, MERCHANT.x, MERCHANT.y)).toBe(true)
  })

  it('隔了一个屏幕不算', () => {
    expect(nearNpc(MERCHANT, MERCHANT.x + NPC_RANGE + 1, MERCHANT.y)).toBe(false)
    expect(nearNpc(null as any, MERCHANT.x, MERCHANT.y)).toBe(false)
    expect(nearNpc(MERCHANT, NaN, MERCHANT.y)).toBe(false)
  })
})

describe('isStockItem', () => {
  it('在售的几样为 true', () => {
    for (const id of ['jinchuangyao', 'huichengfu', 'tiejian', 'huyufu']) {
      expect(isStockItem(id)).toBe(true)
    }
  })

  it('原型链上的名字一律为 false', () => {
    for (const bad of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf']) {
      expect(isStockItem(bad)).toBe(false)
    }
  })

  it('非字符串一律为 false', () => {
    for (const bad of [null, undefined, 0, 30, [], {}, ['jinchuangyao']]) {
      expect(isStockItem(bad)).toBe(false)
    }
  })

  it('不在售的真实物品为 false', () => {
    expect(isStockItem('diaopi')).toBe(false)
    expect(isStockItem('')).toBe(false)
  })
})

describe('买', () => {
  it('扣五铢、进背包', () => {
    const { room, p } = setup()
    p.wuzhu = 1000
    handleShopBuy(room, 'p1', 'jinchuangyao', 2)
    expect(countOf(p, 'jinchuangyao')).toBe(2)
    expect(p.wuzhu).toBe(1000 - STOCK.jinchuangyao * 2)
  })

  it('五铢不够就一件都不给，也不扣钱', () => {
    const { room, p } = setup()
    p.wuzhu = STOCK.jinchuangyao - 1
    handleShopBuy(room, 'p1', 'jinchuangyao', 1)
    expect(countOf(p, 'jinchuangyao')).toBe(0)
    expect(p.wuzhu).toBe(STOCK.jinchuangyao - 1)
    expect(noticed(room, '五铢不够')).toBe(true)
  })

  it('背包满了不扣钱 —— 先扣后放的话钱没了东西也没有', () => {
    const { room, p } = setup()
    p.wuzhu = 10000
    // 八格塞满：六本不可堆叠的秘籍 + 两样材料，回城符没地方放。
    // **不能用同一种可堆叠物去填** —— 它只会一直往同一格里叠，格子数不涨
    for (const id of [
      'mj_zhenyuanruti', 'mj_jiandangbahuang', 'mj_bawangfu',
      'mj_kuangyanyong', 'mj_lingmaijieluo', 'mj_jianzhen',
      'xiaoducang', 'dongwupi',
    ] as const) addItem(p, id, 1)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    handleShopBuy(room, 'p1', 'huichengfu', 1)
    expect(p.wuzhu).toBe(10000)
    expect(noticed(room, '背包')).toBe(true)
  })

  it('离得远就买不了 —— 不然商店等于全图开着', () => {
    const { room, p } = setup()
    p.wuzhu = 1000
    p.x = MERCHANT.x + NPC_RANGE + 50
    handleShopBuy(room, 'p1', 'jinchuangyao', 1)
    expect(countOf(p, 'jinchuangyao')).toBe(0)
    expect(noticed(room, '太远')).toBe(true)
  })

  it('死人不能买', () => {
    const { room, p } = setup()
    p.wuzhu = 1000
    p.dead = true
    handleShopBuy(room, 'p1', 'jinchuangyao', 1)
    expect(p.wuzhu).toBe(1000)
  })
})

describe('卖', () => {
  it('给五铢、扣格子', () => {
    const { room, p } = setup()
    addItem(p, 'diaopi', 3)
    handleShopSell(room, 'p1', 0, 2)
    expect(countOf(p, 'diaopi')).toBe(1)
    expect(p.wuzhu).toBe(BUYBACK.diaopi * 2)
  })

  it('卖光了格子就没了', () => {
    const { room, p } = setup()
    addItem(p, 'diaopi', 1)
    handleShopSell(room, 'p1', 0, 1)
    expect(p.inventory).toHaveLength(0)
  })

  it('数量超过手上有的就整笔不做 —— 部分成交会让 UI 上的数字和实际对不上', () => {
    const { room, p } = setup()
    addItem(p, 'diaopi', 1)
    handleShopSell(room, 'p1', 0, 5)
    expect(countOf(p, 'diaopi')).toBe(1)
    expect(p.wuzhu).toBe(0)
  })

  it('不收的东西照实说', () => {
    const { room, p } = setup()
    addItem(p, 'huichengfu', 1)
    // 回城符在 BUYBACK 里，换一个确实不收的：空格子
    handleShopSell(room, 'p1', 3, 1)
    expect(p.wuzhu).toBe(0)
  })

  it('离得远卖不了', () => {
    const { room, p } = setup()
    addItem(p, 'diaopi', 1)
    p.y = MERCHANT.y + NPC_RANGE + 50
    handleShopSell(room, 'p1', 0, 1)
    expect(p.wuzhu).toBe(0)
    expect(noticed(room, '太远')).toBe(true)
  })
})

describe('协议校验', () => {
  const parse = (o: unknown) => parseClientMsg(JSON.stringify(o))

  it('收正常的买单', () => {
    expect(parse({ t: 'shopBuy', itemId: 'jinchuangyao', count: 3 }))
      .toEqual({ t: 'shopBuy', itemId: 'jinchuangyao', count: 3 })
  })

  it('不认识的物品名一律拒 —— itemId 是不受信任的输入，'
    + '直接拿去查表会撞上 undefined', () => {
    expect(parse({ t: 'shopBuy', itemId: '__proto__', count: 1 })).toBeNull()
    expect(parse({ t: 'shopBuy', itemId: 'dongwupi', count: 1 })).toBeNull()
  })

  it('数量必须是 1..99 的整数', () => {
    expect(parse({ t: 'shopBuy', itemId: 'jinchuangyao', count: 0 })).toBeNull()
    expect(parse({ t: 'shopBuy', itemId: 'jinchuangyao', count: -3 })).toBeNull()
    expect(parse({ t: 'shopBuy', itemId: 'jinchuangyao', count: 1.5 })).toBeNull()
    expect(parse({ t: 'shopBuy', itemId: 'jinchuangyao', count: 100 })).toBeNull()
  })

  it('卖单的格子号要在背包范围内', () => {
    expect(parse({ t: 'shopSell', slot: 0, count: 1 }))
      .toEqual({ t: 'shopSell', slot: 0, count: 1 })
    expect(parse({ t: 'shopSell', slot: INVENTORY_SLOTS, count: 1 })).toBeNull()
    expect(parse({ t: 'shopSell', slot: -1, count: 1 })).toBeNull()
  })
})
