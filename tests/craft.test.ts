import { describe, it, expect } from 'vitest'
import { RECIPES, isCrafted, isRecipeId, recipeOf } from '../shared/craft'
import { EQUIPS } from '../shared/equip'
import { ITEMS } from '../shared/items'
import { BUYBACK, SMITH, STOCK, NPCS, NPC_RANGE, nearNpc } from '../shared/npc'
import { GATHER_NODES } from '../shared/gather'
import { BAJUN_EAST, blocked } from '../shared/map'
import { CENTER_X, CENTER_Y, INVENTORY_SLOTS, PLAYER_R } from '../shared/constants'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleCraft } from '../server/net'
import { addItem, consumeItem, countOf } from '../server/inventory'
import { parseClientMsg } from '../shared/protocol'
import type { ItemId, PlayerState } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/** 站到铁匠面前、等级与材料都备齐 */
function ready(out: ItemId = 'chitiezhongjian') {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.x = SMITH.x
  p.y = SMITH.y
  const r = recipeOf(out)!
  p.level = r.level
  p.wuzhu = r.wuzhu
  for (const c of r.costs) addItem(p, c.itemId, c.count)
  return { room, p, r }
}

const noticed = (room: Room, part: string): boolean =>
  room.events.some((e) => e.type === 'notice' && e.text.includes(part))

describe('配方表', () => {
  it('三个方子，造出来的都是装备', () => {
    expect(RECIPES).toHaveLength(3)
    for (const r of RECIPES) {
      expect(EQUIPS[r.out], r.out).toBeDefined()
      expect(ITEMS[r.out].kind).toBe('equip')
    }
  })

  it('一件东西只有一个方子 —— 两个方子造同一件会让「该走哪条」没有答案', () => {
    expect(new Set(RECIPES.map((r) => r.out)).size).toBe(RECIPES.length)
  })

  /**
   * 造物**不能买也不能卖**。能买到的话打造这条路没有理由走；
   * 能卖的话它就成了一条把材料换成钱的捷径（材料本来就能直接卖）。
   */
  it('造物货郎既不卖也不收', () => {
    for (const r of RECIPES) {
      expect(STOCK[r.out], r.out).toBeUndefined()
      expect(BUYBACK[r.out], r.out).toBeUndefined()
    }
  })

  it('造得出就穿得上 —— 方子的等级门槛不低于装备本身的', () => {
    for (const r of RECIPES) {
      expect(r.level, r.out).toBeGreaterThanOrEqual(EQUIPS[r.out]!.level)
    }
  })

  /**
   * 每一个方子都要吃**第四带**的赤铁矿。那一带是这条路的门槛 ——
   * 不吃外面的东西的话，打造就成了「在村口刷材料」。
   */
  it('每个方子都吃跨带材料，而且都要第四带的赤铁矿', () => {
    for (const r of RECIPES) {
      const ids = r.costs.map((c) => c.itemId)
      expect(ids, r.out).toContain('chitiekuang')
      expect(new Set(ids).size, r.out).toBeGreaterThanOrEqual(3)
    }
  })

  it('吃的材料都真的采得到或打得到', () => {
    const gatherables = new Set(GATHER_NODES.map((n) => n.item))
    for (const r of RECIPES) {
      for (const c of r.costs) {
        const ok = gatherables.has(c.itemId) || BUYBACK[c.itemId] !== undefined
        expect(ok, `${r.out} 要的 ${c.itemId}`).toBe(true)
        expect(c.count).toBeGreaterThan(0)
      }
    }
  })

  /**
   * 打造的主成本是**跑那一趟**，不是钱。所以五铢那一份要压得比商店
   * 同档（6 级装备 420~600）轻。
   */
  it('五铢那一份比商店最贵那件轻', () => {
    const priciest = Math.max(...Object.values(STOCK))
    for (const r of RECIPES) expect(r.wuzhu, r.out).toBeLessThan(priciest)
  })

  it('isRecipeId 只认表里的那几个', () => {
    expect(isRecipeId('chitiezhongjian')).toBe(true)
    expect(isRecipeId('tiejian')).toBe(false)
    expect(isRecipeId('__proto__')).toBe(false)
    expect(isRecipeId(7)).toBe(false)
    expect(isCrafted('chitiezhongjian')).toBe(true)
    expect(isCrafted('tiejian')).toBe(false)
  })
})

describe('铁匠', () => {
  it('在村里，离出生点比交互范围远 —— 一复活不该自动开着打造页', () => {
    const d = Math.hypot(SMITH.x - CENTER_X, SMITH.y - CENTER_Y)
    expect(d).toBeGreaterThan(NPC_RANGE)
    expect(d).toBeLessThan(400)
  })

  /**
   * 第一版把铁匠摆在 (+106, +106)，那正落在**东南长屋的地基里** ——
   * 炉子整个埋进了屋子，只剩一行名字浮在屋顶上。中心村的空地不多，
   * 这条断言让那个坑不会再踩第二次（货郎与悬赏牌当年也各踩过一次）。
   */
  it('三位 NPC 都不埋在障碍里', () => {
    for (const npc of NPCS) {
      expect(blocked(BAJUN_EAST, npc.x, npc.y, PLAYER_R), npc.name).toBe(false)
    }
  })

  it('三位 NPC 两两分得开 —— 站在一处不该同时够着两个', () => {
    for (let i = 0; i < NPCS.length; i++) {
      for (let j = i + 1; j < NPCS.length; j++) {
        const a = NPCS[i]
        const b = NPCS[j]
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.name} × ${b.name}`)
          .toBeGreaterThan(NPC_RANGE * 2)
      }
    }
  })
})

describe('打造', () => {
  it('料齐钱够就造得出，材料与钱一起扣', () => {
    const { room, p, r } = ready()
    handleCraft(room, 'p1', r.out)
    expect(countOf(p, r.out)).toBe(1)
    expect(p.wuzhu).toBe(0)
    for (const c of r.costs) expect(countOf(p, c.itemId), c.itemId).toBe(0)
    expect(noticed(room, '打造出了')).toBe(true)
  })

  it('离铁匠太远造不了', () => {
    const { room, p, r } = ready()
    p.x = SMITH.x + NPC_RANGE + 50
    handleCraft(room, 'p1', r.out)
    expect(countOf(p, r.out)).toBe(0)
    expect(noticed(room, '太远')).toBe(true)
  })

  it('等级不够造不了，材料一样不扣', () => {
    const { room, p, r } = ready()
    p.level = r.level - 1
    handleCraft(room, 'p1', r.out)
    expect(countOf(p, r.out)).toBe(0)
    expect(countOf(p, r.costs[0].itemId)).toBe(r.costs[0].count)
    expect(noticed(room, '级才造得出')).toBe(true)
  })

  /**
   * **材料与钱一起验、一起扣。** 分两步的话「材料够、钱不够」会先把材料吃掉，
   * 玩家什么都没拿到还少了一堆矿。
   */
  it('钱不够时材料一个都不扣', () => {
    const { room, p, r } = ready()
    p.wuzhu = r.wuzhu - 1
    handleCraft(room, 'p1', r.out)
    expect(countOf(p, r.out)).toBe(0)
    for (const c of r.costs) expect(countOf(p, c.itemId), c.itemId).toBe(c.count)
    expect(noticed(room, '五铢不够')).toBe(true)
  })

  it('材料差一个就不做，钱也不扣', () => {
    const { room, p, r } = ready()
    consumeItem(p, r.costs[0].itemId, 1)
    handleCraft(room, 'p1', r.out)
    expect(countOf(p, r.out)).toBe(0)
    expect(p.wuzhu).toBe(r.wuzhu)
    expect(noticed(room, '还差 1')).toBe(true)
  })

  it('背包满时不扣材料也不扣钱 —— 造物不可堆叠，塞不进去就整笔不做', () => {
    const { room, p, r } = ready()
    // 每样材料都留一份，扣完仍占格，才是真正放不下成品的场景。
    for (const c of r.costs) addItem(p, c.itemId, 1)
    // 把背包塞满**不可堆叠**的东西。可堆叠的塞不满格子（它们只占一格），
    // 用 jinchuangyao 那种会死循环
    while (p.inventory.length < INVENTORY_SLOTS) addItem(p, 'yupei', 1)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    const before = p.wuzhu
    handleCraft(room, 'p1', r.out)
    expect(countOf(p, r.out)).toBe(0)
    expect(p.wuzhu).toBe(before)
    expect(noticed(room, '背包已满')).toBe(true)
  })

  it('死人不能打造', () => {
    const { room, p, r } = ready()
    p.dead = true
    handleCraft(room, 'p1', r.out)
    expect(countOf(p, r.out)).toBe(0)
  })

  it('不存在的方子一声不响地拒掉', () => {
    const { room, p } = ready()
    handleCraft(room, 'p1', '__proto__')
    expect(room.events).toHaveLength(0)
  })

  it('三个方子都造得出来', () => {
    for (const out of RECIPES.map((r) => r.out)) {
      const { room, p } = ready(out)
      handleCraft(room, 'p1', out)
      expect(countOf(p, out), out).toBe(1)
    }
  })
})

describe('consumeItem', () => {
  const mk = (): PlayerState => {
    const room = new Room()
    return newPlayer('p1', '甲', 'jianshi', room.map)
  }

  it('跨格子扣', () => {
    const p = mk()
    addItem(p, 'chitiekuang', 5)
    expect(consumeItem(p, 'chitiekuang', 3)).toBe(true)
    expect(countOf(p, 'chitiekuang')).toBe(2)
  })

  it('不够就一个都不扣 —— 扣到一半发现不够的话材料会凭空少一截', () => {
    const p = mk()
    addItem(p, 'chitiekuang', 2)
    expect(consumeItem(p, 'chitiekuang', 5)).toBe(false)
    expect(countOf(p, 'chitiekuang')).toBe(2)
  })

  it('扣光了就把格子腾出来', () => {
    const p = mk()
    addItem(p, 'chitiekuang', 2)
    consumeItem(p, 'chitiekuang', 2)
    expect(p.inventory.some((s) => s.itemId === 'chitiekuang')).toBe(false)
  })
})

describe('协议层', () => {
  it('craft 只收表里的方子 id', () => {
    expect(parseClientMsg('{"t":"craft","out":"canyufuzhang"}'))
      .toEqual({ t: 'craft', out: 'canyufuzhang' })
    expect(parseClientMsg('{"t":"craft","out":"tiejian"}')).toBe(null)
    expect(parseClientMsg('{"t":"craft","out":"__proto__"}')).toBe(null)
    expect(parseClientMsg('{"t":"craft"}')).toBe(null)
  })
})

describe('nearNpc 对铁匠一样成立', () => {
  it('站在摊前算到了，退开一点就不算', () => {
    expect(nearNpc(SMITH, SMITH.x, SMITH.y)).toBe(true)
    expect(nearNpc(SMITH, SMITH.x + NPC_RANGE + 1, SMITH.y)).toBe(false)
  })
})
