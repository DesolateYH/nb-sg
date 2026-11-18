import { describe, it, expect } from 'vitest'
import { newPlayer, Room } from '../server/room'
import { addItem, consumeItem, consumeSlot, countOf } from '../server/inventory'
import { INVENTORY_SLOTS } from '../shared/constants'

/**
 * 这几条纯函数一直只被各个 handler 的测试间接跑到（craft / equip / shop /
 * drops），没有一处直接对着 PlayerState.inventory 断言过它们自己的行为。
 * 间接测试钉住的是「handler 用对了」，钉不住「函数本身在边界上做对了」——
 * 比如 consumeItem 跨多格时到底扣的是哪几格。
 */
function player() {
  const room = new Room()
  return newPlayer('p1', '甲', 'jianshi', room.map)
}

describe('countOf', () => {
  it('同一样东西分散在多个格子里，加总', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 3 }, { itemId: 'zhusun', count: 2 }]
    expect(countOf(p, 'zhusun')).toBe(5)
  })

  it('背包里没有就是 0', () => {
    const p = player()
    expect(countOf(p, 'zhusun')).toBe(0)
  })

  it('inventory 形状坏了不崩，按 0 个处理', () => {
    for (const bad of [null, undefined, 42, 'inv', {}] as unknown[]) {
      const p = player()
      p.inventory = bad as never
      expect(countOf(p, 'zhusun')).toBe(0)
    }
  })
})

describe('addItem', () => {
  it('五铢直接进钱袋，不占格子', () => {
    const p = player()
    expect(addItem(p, 'wuzhu', 50)).toBe(true)
    expect(p.wuzhu).toBe(50)
    expect(p.inventory).toHaveLength(0)
  })

  it('可堆叠的东西已有一格时往上加，不新开格子', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 3 }]
    expect(addItem(p, 'zhusun', 2)).toBe(true)
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 5 }])
  })

  it('不可堆叠的东西即使同名也各占一格', () => {
    const p = player()
    expect(addItem(p, 'tiejian', 1)).toBe(true)
    expect(addItem(p, 'tiejian', 1)).toBe(true)
    expect(p.inventory).toEqual([{ itemId: 'tiejian', count: 1 }, { itemId: 'tiejian', count: 1 }])
  })

  it('不可堆叠的东西一次买两件，分成两格各一件', () => {
    const p = player()
    expect(addItem(p, 'tiejian', 2)).toBe(true)
    expect(p.inventory).toEqual([
      { itemId: 'tiejian', count: 1 },
      { itemId: 'tiejian', count: 1 },
    ])
  })

  it('格子不够放下全部时一件都不塞 —— 塞一半等于吞了玩家的钱', () => {
    const p = player()
    for (let i = 0; i < INVENTORY_SLOTS - 1; i++) addItem(p, 'tiejian', 1)
    expect(addItem(p, 'tiejian', 2)).toBe(false)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS - 1)
  })

  it('数量不是正数时什么都不加', () => {
    const p = player()
    expect(addItem(p, 'tiejian', 0)).toBe(false)
    expect(p.inventory).toHaveLength(0)
  })

  it.each([
    { itemId: 'wuzhu', count: -2 },
    { itemId: 'wuzhu', count: 0 },
    { itemId: 'wuzhu', count: 1.5 },
    { itemId: 'zhusun', count: 1.5 },
    { itemId: 'tiejian', count: 1.5 },
  ] as const)('$itemId 入包数量 $count 不是正整数时拒绝整笔事务', ({ itemId, count }) => {
    const p = player()
    p.wuzhu = 100
    p.inventory = [{ itemId: 'zhusun', count: 3 }]

    expect(addItem(p, itemId, count)).toBe(false)
    expect(p.wuzhu).toBe(100)
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 3 }])
  })

  it('格子满了塞不进新种类，返回 false 且背包不变', () => {
    const p = player()
    for (let i = 0; i < INVENTORY_SLOTS; i++) addItem(p, 'tiejian', 1)
    const before = p.inventory.length
    expect(addItem(p, 'taomuzhang', 1)).toBe(false)
    expect(p.inventory).toHaveLength(before)
  })

  it('格子满了但加的是已有的可堆叠种类，仍然加得进去', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 1 }]
    for (let i = 1; i < INVENTORY_SLOTS; i++) addItem(p, 'tiejian', 1)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    expect(addItem(p, 'zhusun', 4)).toBe(true)
    expect(countOf(p, 'zhusun')).toBe(5)
  })

  it.each(['__proto__', 'constructor', 'toString'])('原型链上的名字 %s 不是道具，拒绝整笔且背包不变', (itemId) => {
    const p = player()
    p.wuzhu = 100
    p.inventory = [{ itemId: 'zhusun', count: 3 }]
    // ITEMS[itemId].stackable 对这几个名字读到的是 Object.prototype / 函数，
    // 不拦的话它们会被当成不可堆叠道具塞进背包，之后取价、计数全乱
    expect(addItem(p, itemId as any, 1)).toBe(false)
    expect(p.wuzhu).toBe(100)
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 3 }])
  })

  it('完全未知的物品名返回 false 而不是抛 TypeError', () => {
    const p = player()
    expect(addItem(p, '屠龙刀' as any, 1)).toBe(false)
    expect(p.inventory).toEqual([])
  })

  it('堆叠求和超出安全整数时整笔不加 —— MAX+1 会变成 9007199254740992 将来算钱会丢精度', () => {
    const p = player()
    p.inventory = [{ itemId: 'dongwupi', count: Number.MAX_SAFE_INTEGER }]
    expect(addItem(p, 'dongwupi', 1)).toBe(false)
    expect(p.inventory).toEqual([{ itemId: 'dongwupi', count: Number.MAX_SAFE_INTEGER }])
  })

  it('新开一格的数量超出安全整数时不推格子', () => {
    const p = player()
    expect(addItem(p, 'dongwupi', Number.MAX_SAFE_INTEGER + 2)).toBe(false)
    expect(p.inventory).toEqual([])
  })

  it('五铢累加超出安全整数时整笔不加，钱袋保持不动', () => {
    const p = player()
    p.wuzhu = Number.MAX_SAFE_INTEGER
    expect(addItem(p, 'wuzhu', 1)).toBe(false)
    expect(p.wuzhu).toBe(Number.MAX_SAFE_INTEGER)
  })
})

describe('consumeSlot 格子下标校验', () => {
  it('非整数/负数/字符串下标一律拒绝，且不改背包', () => {
    for (const bad of ['0' as never, -1, 1.5, NaN, Infinity]) {
      const p = player()
      p.inventory = [{ itemId: 'jinchuangyao', count: 2 }]
      expect(consumeSlot(p, bad, 1)).toBe(false)
      expect(p.inventory).toEqual([{ itemId: 'jinchuangyao', count: 2 }])
    }
  })
})

describe('consumeSlot', () => {
  it('够扣就扣，格子没空就留着', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 5 }]
    expect(consumeSlot(p, 0, 2)).toBe(true)
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 3 }])
  })

  it('扣到 0 就把格子整个移除', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 2 }]
    expect(consumeSlot(p, 0, 2)).toBe(true)
    expect(p.inventory).toHaveLength(0)
  })

  it('数量不够就整笔不扣，返回 false', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 1 }]
    expect(consumeSlot(p, 0, 2)).toBe(false)
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 1 }])
  })

  it.each([-2, 0, 1.5])('按格扣除数量 %s 不是正整数时库存不变', (n) => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 3 }, { itemId: 'lugen', count: 2 }]

    expect(consumeSlot(p, 0, n)).toBe(false)
    expect(p.inventory).toEqual([
      { itemId: 'zhusun', count: 3 },
      { itemId: 'lugen', count: 2 },
    ])
  })

  it('格子本来就是空的，返回 false', () => {
    const p = player()
    expect(consumeSlot(p, 0, 1)).toBe(false)
  })
})

describe('consumeItem —— 按 itemId 跨格扣', () => {
  it.each([-2, 0, 2.5])('按物品扣除数量 %s 不是正整数时所有格子不变', (n) => {
    const p = player()
    p.inventory = [
      { itemId: 'zhusun', count: 2 },
      { itemId: 'lugen', count: 9 },
      { itemId: 'zhusun', count: 2 },
    ]

    expect(consumeItem(p, 'zhusun', n)).toBe(false)
    expect(p.inventory).toEqual([
      { itemId: 'zhusun', count: 2 },
      { itemId: 'lugen', count: 9 },
      { itemId: 'zhusun', count: 2 },
    ])
  })

  it('不够就一个都不扣 —— 造物不可堆叠，扣到一半材料会凭空少一截', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 2 }]
    expect(consumeItem(p, 'zhusun', 5)).toBe(false)
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 2 }])
  })

  it('够了就跨多个格子扣，扣完的格子被移除', () => {
    const p = player()
    p.inventory = [
      { itemId: 'zhusun', count: 2 },
      { itemId: 'lugen', count: 9 },
      { itemId: 'zhusun', count: 3 },
    ]
    expect(consumeItem(p, 'zhusun', 4)).toBe(true)
    expect(countOf(p, 'zhusun')).toBe(1)
    expect(countOf(p, 'lugen')).toBe(9)
  })

  it('刚好扣光的格子会消失，其他格子不受影响', () => {
    const p = player()
    p.inventory = [{ itemId: 'lugen', count: 1 }, { itemId: 'zhusun', count: 3 }]
    expect(consumeItem(p, 'zhusun', 3)).toBe(true)
    expect(p.inventory).toEqual([{ itemId: 'lugen', count: 1 }])
  })
})
