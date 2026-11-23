import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleEquip, handleUnequip } from '../server/net'
import { addItem, countOf } from '../server/inventory'
import { attackCdOf, attrsOf, maxHpOf, sumAttrs, ZERO_ATTRS } from '../shared/attrs'
import { ITEMS, itemName } from '../shared/items'
import { EQUIPS, EQUIP_PARTS, emptyEquipped, equipBonus, equipOf, isEquipPart } from '../shared/equip'
import { isCrafted } from '../shared/craft'
import { STOCK } from '../shared/npc'
import { INVENTORY_SLOTS, expToNext } from '../shared/constants'
import { grantExp, resolvePlayerAction } from '../server/combatResolve'
import { spawnAllMobs } from '../server/spawner'
import { attackCdFor } from '../shared/classes'
import { parseClientMsg } from '../shared/protocol'
import type { ItemId } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup(cls: 'jianshi' | 'xianshushi' = 'jianshi') {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  return { room, p }
}

function noticed(room: Room, part: string): boolean {
  return room.events.some((e) => e.type === 'notice' && e.text.includes(part))
}

describe('装备表', () => {
  const list = Object.values(EQUIPS)

  it('每件都在物品表里，而且 kind 是 equip —— 两张表对不上的话'
    + '背包里会出现一件点了没反应的东西', () => {
    for (const e of list) expect(ITEMS[e.id].kind).toBe('equip')
  })

  it('反过来也成立：kind 是 equip 的都有装备定义', () => {
    for (const def of Object.values(ITEMS)) {
      if (def.kind === 'equip') expect(EQUIPS[def.id]).toBeDefined()
    }
  })

  it('每件至少加一条属性，而且都是正数 —— 减属性的装备没人会穿', () => {
    for (const e of list) {
      const sum = Object.values(e.bonus).reduce((a, b) => a + b, 0)
      expect(sum).toBeGreaterThan(0)
      for (const v of Object.values(e.bonus)) expect(v).toBeGreaterThan(0)
    }
  })

  it('三个部位都有货 —— 少一个部位那个格子永远是空的', () => {
    for (const part of EQUIP_PARTS) {
      expect(list.some((e) => e.part === part), part).toBe(true)
    }
  })

  it('物理与法术各有兵器 —— 只出一种的话另外三个职业没得穿', () => {
    const weapons = list.filter((e) => e.part === 'weapon')
    expect(weapons.some((e) => (e.bonus.wuli ?? 0) > 0)).toBe(true)
    expect(weapons.some((e) => (e.bonus.zhili ?? 0) > 0)).toBe(true)
  })

  /**
   * 装备有**两条来路**：货郎卖的、铁匠造的。
   * 每一件必须恰好属于其中一条 —— 造物也能买的话打造这条路就没有理由走，
   * 而两条都不通的装备等于不存在（掉落表里没有装备）。
   */
  it('每件装备恰好有一条来路：要么货郎卖，要么铁匠造', () => {
    for (const e of list) {
      const buyable = (STOCK[e.id] ?? 0) > 0
      expect(buyable !== isCrafted(e.id), `${e.id}`).toBe(true)
    }
  })

  it('货郎卖的那几件里，等级要求越高的越贵 —— 反过来的话高级货没人买', () => {
    const w = list
      .filter((e) => e.part === 'weapon' && !isCrafted(e.id))
      .sort((a, b) => a.level - b.level)
    for (let i = 1; i < w.length; i++) {
      if (w[i].level === w[i - 1].level) continue
      expect(STOCK[w[i].id]!).toBeGreaterThan(STOCK[w[i - 1].id]!)
    }
  })

  /**
   * 造物必须**强过**商店最好的同部位那件，否则跑几带采材料这一趟没有理由。
   * 判据取「同部位、同属性方向上加得最多的那件」。
   */
  it('造物比货郎那档强 —— 不然跑那一趟没有理由', () => {
    const best = (part: string, attr: 'wuli' | 'zhili' | 'tizhi') => Math.max(
      ...list.filter((e) => e.part === part && !isCrafted(e.id))
        .map((e) => e.bonus[attr] ?? 0),
    )
    expect(EQUIPS.chitiezhongjian!.bonus.wuli!).toBeGreaterThan(best('weapon', 'wuli'))
    expect(EQUIPS.canyufuzhang!.bonus.zhili!).toBeGreaterThan(best('weapon', 'zhili'))
    expect(EQUIPS.xuanshihuxin!.bonus.tizhi!).toBeGreaterThan(best('armor', 'tizhi'))
  })
})

describe('equipBonus', () => {
  it('空装备栏一条都不加', () => {
    expect(equipBonus(emptyEquipped())).toEqual(ZERO_ATTRS)
  })

  it('把三个部位加起来', () => {
    const e = emptyEquipped()
    e.weapon = 'tiejian'
    e.armor = 'bujia'
    const b = equipBonus(e)
    expect(b.wuli).toBe(EQUIPS.tiejian!.bonus.wuli)
    expect(b.tizhi).toBe(EQUIPS.bujia!.bonus.tizhi)
  })

  it('装备栏里塞了不存在的东西就当没穿 —— 存档是外部输入', () => {
    const e = emptyEquipped()
    ;(e as Record<string, unknown>).weapon = '不存在的剑'
    expect(equipBonus(e)).toEqual(ZERO_ATTRS)
  })

  it('原型链上的名字当没穿，而不是读到函数上崩掉 —— '
    + 'EQUIPS 是普通对象，toString / __proto__ 都是真值', () => {
    expect(() => equipBonus({ ...emptyEquipped(), weapon: 'toString' as ItemId }))
      .not.toThrow()
    expect(equipBonus({ ...emptyEquipped(), weapon: 'toString' as ItemId }))
      .toEqual(ZERO_ATTRS)
  })

  it('部位对不上的装备一条都不加 —— weapon 里塞一件甲不该白拿体质', () => {
    expect(equipBonus({ ...emptyEquipped(), weapon: 'bujia' })).toEqual(ZERO_ATTRS)
  })

  it('非有限 bonus（NaN / Infinity）当 0 —— 坏数值不该把整条属性毒成 NaN', () => {
    const orig = EQUIPS.tiejian!.bonus.wuli
    try {
      for (const bad of [NaN, Infinity, -Infinity]) {
        ;(EQUIPS.tiejian!.bonus as { wuli: number }).wuli = bad
        const b = equipBonus({ ...emptyEquipped(), weapon: 'tiejian' })
        expect(Number.isFinite(b.wuli), String(bad)).toBe(true)
        expect(b.wuli, String(bad)).toBe(0)
      }
    } finally {
      EQUIPS.tiejian!.bonus.wuli = orig
    }
  })
})

describe('attackCdOf 的下限', () => {
  it('敏捷堆高了攻速间隔不会归零或变负 —— 0 会让普攻变成每子步一次，'
    + '一秒 60 下', () => {
    expect(attackCdOf({ ...ZERO_ATTRS, minjie: 100 })).toBeGreaterThan(0.1)
  })

  it('正常范围内还是原公式 —— 加了下限不能把老数值也改掉', () => {
    expect(attackCdOf(attrsOf('jianshi', 1))).toBeCloseTo(0.35)
    expect(attackCdOf(attrsOf('haojie', 1))).toBeCloseTo(0.6)
  })
})

describe('穿脱', () => {
  it('穿上就吃属性，生命上限跟着涨', () => {
    const { room, p } = setup()
    const before = p.maxHp
    addItem(p, 'bujia', 1)
    handleEquip(room, 'p1', 0)
    expect(p.equipped.armor).toBe('bujia')
    expect(p.inventory).toHaveLength(0)
    expect(p.maxHp).toBe(before + EQUIPS.bujia!.bonus.tizhi! * 5)
  })

  it('脱下来生命上限回落，当前血量跟着夹 —— 不夹的话会出现 180/120', () => {
    const { room, p } = setup()
    addItem(p, 'bujia', 1)
    handleEquip(room, 'p1', 0)
    p.hp = p.maxHp
    handleUnequip(room, 'p1', 'armor')
    expect(p.equipped.armor).toBeNull()
    expect(p.hp).toBe(p.maxHp)
    expect(countOf(p, 'bujia')).toBe(1)
  })

  it('换同部位的另一件时旧的退回背包 —— 直接覆盖等于把它吞了', () => {
    const { room, p } = setup()
    p.level = 20
    addItem(p, 'tiejian', 1)
    addItem(p, 'jingtiedao', 1)
    handleEquip(room, 'p1', 0)
    handleEquip(room, 'p1', 0) // 铁剑已穿走，长刀滑到 0 号格
    expect(p.equipped.weapon).toBe('jingtiedao')
    expect(countOf(p, 'tiejian')).toBe(1)
  })

  it('背包满时旧装备放不回去，整笔换装都不做 —— 不能把旧的吞掉', () => {
    const { room, p } = setup()
    p.level = 20
    p.equipped.weapon = 'tiejian'
    // 直接构造损坏存档里那种「一格两把」的堆叠：addItem 已经不会
    // 再制造它（不可堆叠物品一件一格），但这个场景仍要能从坏存档里恢复
    p.inventory = [
      { itemId: 'jingtiedao', count: 2 },
      ...([
        'mj_zhenyuanruti', 'mj_jiandangbahuang', 'mj_bawangfu',
        'mj_kuangyanyong', 'mj_lingmaijieluo', 'mj_jianzhen',
        'xiaoducang',
      ] as const).map((itemId) => ({ itemId, count: 1 })),
    ]
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)

    handleEquip(room, 'p1', 0)

    expect(p.equipped.weapon).toBe('tiejian')
    expect(p.inventory[0]).toEqual({ itemId: 'jingtiedao', count: 2 })
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    expect(noticed(room, '背包')).toBe(true)
  })

  it('回滚补回的是被扣掉的那一件，不能插回一个 0 个的格子', () => {
    const { room, p } = setup()
    p.level = 20
    p.equipped.weapon = 'tiejian'
    // 损坏/超容量的存档：9 格，第 0 格只有一把精铁刀。
    // 扣掉它之后背包仍有 8 格，旧铁剑还是放不进去，必须整笔回滚
    p.inventory = [
      { itemId: 'jingtiedao', count: 1 },
      { itemId: 'mj_zhenyuanruti', count: 1 },
      { itemId: 'mj_jiandangbahuang', count: 1 },
      { itemId: 'mj_bawangfu', count: 1 },
      { itemId: 'mj_kuangyanyong', count: 1 },
      { itemId: 'mj_lingmaijieluo', count: 1 },
      { itemId: 'mj_jianzhen', count: 1 },
      { itemId: 'xiaoducang', count: 1 },
      { itemId: 'dongwupi', count: 1 },
    ]
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS + 1)

    handleEquip(room, 'p1', 0)

    expect(p.equipped.weapon).toBe('tiejian')
    expect(countOf(p, 'jingtiedao')).toBe(1)
    expect(p.inventory.some((s) => s.count === 0)).toBe(false)
    expect(noticed(room, '背包')).toBe(true)
  })

  it('等级不够穿不上，也不消耗', () => {
    const { room, p } = setup()
    addItem(p, 'jingtiedao', 1)
    handleEquip(room, 'p1', 0)
    expect(p.equipped.weapon).toBeNull()
    expect(countOf(p, 'jingtiedao')).toBe(1)
    expect(noticed(room, '级')).toBe(true)
  })

  it('不是装备的东西穿不上', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    handleEquip(room, 'p1', 0)
    expect(p.equipped.weapon).toBeNull()
    expect(countOf(p, 'jinchuangyao')).toBe(1)
  })

  it('背包满了脱不下来 —— 脱下来的那件没地方放', () => {
    const { room, p } = setup()
    addItem(p, 'bujia', 1)
    handleEquip(room, 'p1', 0)
    for (const id of [
      'mj_zhenyuanruti', 'mj_jiandangbahuang', 'mj_bawangfu',
      'mj_kuangyanyong', 'mj_lingmaijieluo', 'mj_jianzhen',
      'xiaoducang', 'dongwupi',
    ] as const) addItem(p, id, 1)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    handleUnequip(room, 'p1', 'armor')
    expect(p.equipped.armor).toBe('bujia')
    expect(noticed(room, '背包')).toBe(true)
  })

  it('死着不能换装', () => {
    const { room, p } = setup()
    addItem(p, 'bujia', 1)
    p.dead = true
    handleEquip(room, 'p1', 0)
    expect(p.equipped.armor).toBeNull()
  })
})

describe('装备与派生属性', () => {
  it('**升级时重算的生命上限要带上装备那份** —— 漏掉的话穿着布甲升一级，'
    + '生命上限反而掉回没穿的数', () => {
    const { room, p } = setup()
    addItem(p, 'bujia', 1)
    handleEquip(room, 'p1', 0)
    const withArmor = p.maxHp
    grantExp(room, 'p1', expToNext(1))
    expect(p.level).toBe(2)
    expect(p.maxHp).toBeGreaterThan(withArmor)
    expect(p.maxHp).toBe(
      maxHpOf(sumAttrs(attrsOf(p.cls, 2), equipBonus(p.equipped))),
    )
  })


  it('**武器加的武力真的打到怪身上** —— 只改属性表而结算不带装备的话，'
    + '面板数字涨了、伤害一点没变，装备等于没做', () => {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    room.addPlayer(p, ctx('p1'))
    spawnAllMobs(room)
    const m = [...room.mobs.values()][0]
    m.x = p.x + 20
    m.y = p.y
    p.targetId = m.id

    const hp0 = m.hp
    resolvePlayerAction(room, p, -1)
    const bare = hp0 - m.hp

    m.hp = m.maxHp
    addItem(p, 'tiejian', 1)
    handleEquip(room, 'p1', 0)
    p.attackCd = 0
    resolvePlayerAction(room, p, -1)
    expect(m.maxHp - m.hp).toBeGreaterThan(bare)
  })

  it('**两端算出的攻速要一样** —— 服务端不带装备加成的话，'
    + '客户端预测得更快，纠偏距离不再恒为 0', () => {
    const { room, p } = setup()
    addItem(p, 'yupei', 1)
    p.level = 10
    handleEquip(room, 'p1', 0)
    const bonus = equipBonus(p.equipped)
    expect(attackCdFor(p.cls, p.level, bonus)).toBeLessThan(attackCdFor(p.cls, p.level))
  })

  it('武器加的武力真的进了伤害基数', () => {
    const { room, p } = setup()
    addItem(p, 'tiejian', 1)
    const base = attrsOf(p.cls, p.level)
    handleEquip(room, 'p1', 0)
    const withGear = sumAttrs(attrsOf(p.cls, p.level), equipBonus(p.equipped))
    expect(withGear.wuli).toBe(base.wuli + EQUIPS.tiejian!.bonus.wuli!)
    expect(maxHpOf(withGear)).toBe(p.maxHp)
  })

  it('equipOf 认得每一件，认不出的返回 null', () => {
    expect(equipOf('tiejian')?.part).toBe('weapon')
    expect(equipOf('jinchuangyao')).toBeNull()
  })

  it('equipOf 不把原型链上的名字当装备 —— toString / __proto__ 都是真值', () => {
    expect(equipOf('toString' as ItemId)).toBeNull()
    expect(equipOf('__proto__' as ItemId)).toBeNull()
  })
})

describe('isEquipPart —— part 来自客户端，是不受信任的输入', () => {
  it('三个部位名都认得', () => {
    for (const part of EQUIP_PARTS) expect(isEquipPart(part)).toBe(true)
  })

  it('不是这三个之一一律拒，包括同名字符串攻击那一类', () => {
    expect(isEquipPart('__proto__')).toBe(false)
    expect(isEquipPart('toString')).toBe(false)
    expect(isEquipPart('weaponx')).toBe(false)
    expect(isEquipPart(42)).toBe(false)
    expect(isEquipPart(null)).toBe(false)
  })
})

describe('协议校验 —— unequip', () => {
  const parse = (o: unknown) => parseClientMsg(JSON.stringify(o))

  it('收正常的卸装备', () => {
    expect(parse({ t: 'unequip', part: 'weapon' }))
      .toEqual({ t: 'unequip', part: 'weapon' })
  })

  it('不认识的部位名一律拒，这条从加 unequip 起就没有测试覆盖', () => {
    expect(parse({ t: 'unequip', part: '__proto__' })).toBeNull()
    expect(parse({ t: 'unequip', part: 'helmet' })).toBeNull()
    expect(parse({ t: 'unequip', part: 7 })).toBeNull()
    expect(parse({ t: 'unequip' })).toBeNull()
  })
})

describe('itemName 非字符串 —— id 来自存档或协议，是外部输入', () => {
  it('数组与对象的 ToPropertyKey 绕过不算真 id', () => {
    expect(itemName(['wuzhu'] as any)).toBe('未知物品')
    expect(itemName({ toString: () => 'wuzhu' } as any)).toBe('未知物品')
    expect(itemName('wuzhu')).toBe('五铢')
    expect(itemName('toString' as ItemId)).toBe('未知物品')
  })
})
