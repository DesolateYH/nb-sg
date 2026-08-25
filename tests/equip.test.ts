import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleEquip, handleUnequip } from '../server/net'
import { addItem, countOf } from '../server/inventory'
import { attackCdOf, attrsOf, maxHpOf, sumAttrs, ZERO_ATTRS } from '../shared/attrs'
import { ITEMS } from '../shared/items'
import { EQUIPS, EQUIP_PARTS, emptyEquipped, equipBonus, equipOf } from '../shared/equip'
import { STOCK } from '../shared/npc'
import { INVENTORY_SLOTS, expToNext } from '../shared/constants'
import { grantExp } from '../server/combatResolve'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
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

  it('货郎每件都卖 —— 掉落表里没有装备，买不到就等于没有', () => {
    for (const e of list) expect(STOCK[e.id]).toBeGreaterThan(0)
  })

  it('等级要求越高的越贵 —— 反过来的话高级货没人买', () => {
    const w = list.filter((e) => e.part === 'weapon').sort((a, b) => a.level - b.level)
    for (let i = 1; i < w.length; i++) {
      if (w[i].level === w[i - 1].level) continue
      expect(STOCK[w[i].id]!).toBeGreaterThan(STOCK[w[i - 1].id]!)
    }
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
})
