import { describe, it, expect, afterEach } from 'vitest'
import { Store, type SavedProfile } from '../server/persistence'
import { INVENTORY_SLOTS } from '../shared/constants'

let store: Store | null = null

afterEach(() => {
  store?.close()
  store = null
})

const PROFILE: SavedProfile = {
  visited: ['cun', 'xigu2'],
  nickname: '赵子龙',
  cls: 'jianshi',
  level: 3,
  exp: 120,
  hp: 88,
  wuzhu: 456,
  inventory: [
    { itemId: 'jinchuangyao', count: 2 },
    { itemId: 'dongwupi', count: 7 },
  ],
  equipped: { weapon: 'tiejian', armor: 'bujia', accessory: null },
  bounty: { id: 'zhuyeqing', killed: 3 },
  stats: { kills: 12, elites: 1, deaths: 2, bounties: 3 },
}

describe('Store', () => {
  it('读一个不存在的 token 返回 null', () => {
    store = new Store(':memory:')
    expect(store.load('没见过的token')).toBeNull()
  })

  it('写入后能原样读回', () => {
    store = new Store(':memory:')
    store.save('tok-1', PROFILE)
    expect(store.load('tok-1')).toEqual(PROFILE)
  })

  it('同一 token 二次写入是覆盖而非新增', () => {
    store = new Store(':memory:')
    store.save('tok-1', PROFILE)
    store.save('tok-1', { ...PROFILE, level: 9, wuzhu: 1 })
    const got = store.load('tok-1')!
    expect(got.level).toBe(9)
    expect(got.wuzhu).toBe(1)
  })

  it('不同 token 互不干扰', () => {
    store = new Store(':memory:')
    store.save('a', PROFILE)
    store.save('b', { ...PROFILE, nickname: '张翼德', cls: 'haojie' })
    expect(store.load('a')!.nickname).toBe('赵子龙')
    expect(store.load('b')!.cls).toBe('haojie')
  })

  it('背包为空也能正确往返', () => {
    store = new Store(':memory:')
    store.save('e', { ...PROFILE, inventory: [] })
    expect(store.load('e')!.inventory).toEqual([])
  })

  it('库里的 inventory 字段损坏时按空背包处理，不抛异常', () => {
    store = new Store(':memory:')
    store.save('bad', PROFILE)
    store.rawSetInventoryForTest('bad', '{不是合法JSON')
    expect(store.load('bad')!.inventory).toEqual([])
  })

  it('库里的职业字段非法时返回 null，而不是造出一个坏角色', () => {
    store = new Store(':memory:')
    store.save('bad2', PROFILE)
    // 转职职业名不是可创建的基础职业。以前这里写 'youxia'，游侠实现之后它合法了
    store.rawSetClassForTest('bad2', 'tianweihuanling')
    expect(store.load('bad2')).toBeNull()
  })
})

describe('背包存档校验', () => {
  it('原型链上的名字不是道具 —— constructor 这类键不该变成背包里的东西', () => {
    store = new Store(':memory:')
    store.save('p', PROFILE)
    // `'constructor' in ITEMS` 是 true，真按 in 判断就会让它混进背包，
    // 之后卖店时 BUYBACK['constructor'] 拿到的是函数，五铢直接变成 NaN
    store.rawSetInventoryForTest('p', '[{"itemId":"constructor","count":1}]')
    expect(store.load('p')!.inventory).toEqual([])
  })

  it('最多只认 INVENTORY_SLOTS 格 —— 多出来的条目直接丢掉', () => {
    store = new Store(':memory:')
    store.save('p', PROFILE)
    const nine = Array.from({ length: INVENTORY_SLOTS + 1 }, () => ({ itemId: 'zhusun', count: 1 }))
    store.rawSetInventoryForTest('p', JSON.stringify(nine))
    expect(store.load('p')!.inventory).toHaveLength(INVENTORY_SLOTS)
  })

  it('不可堆叠的东西一格只能一个 —— 存档里写 count: 99 要夹回 1', () => {
    store = new Store(':memory:')
    store.save('p', PROFILE)
    store.rawSetInventoryForTest('p', '[{"itemId":"tiejian","count":99}]')
    expect(store.load('p')!.inventory).toEqual([{ itemId: 'tiejian', count: 1 }])
  })

  it.each([Number.MAX_SAFE_INTEGER + 1, 1e100])('不恢复超出安全整数范围的堆叠数量 %s', (count) => {
    store = new Store(':memory:')
    store.save('p', PROFILE)
    store.rawSetInventoryForTest('p', JSON.stringify([
      { itemId: 'jinchuangyao', count },
      { itemId: 'dongwupi', count: 7 },
    ]))
    expect(store.load('p')!.inventory).toEqual([{ itemId: 'dongwupi', count: 7 }])
  })

  it('不因数量校验丢掉安全整数堆叠或可夹回一件的装备', () => {
    store = new Store(':memory:')
    store.save('p', PROFILE)
    store.rawSetInventoryForTest('p', JSON.stringify([
      { itemId: 'dongwupi', count: Number.MAX_SAFE_INTEGER },
      { itemId: 'tiejian', count: 1e100 },
    ]))
    expect(store.load('p')!.inventory).toEqual([
      { itemId: 'dongwupi', count: Number.MAX_SAFE_INTEGER },
      { itemId: 'tiejian', count: 1 },
    ])
  })

  it('五铢不占格子 —— 存档里混进来的五铢格读回时丢掉', () => {
    store = new Store(':memory:')
    store.save('p', PROFILE)
    // addItem 从不往背包里放五铢（它只进钱袋），存档里出现只能是改库/坏数据：
    // 留着它会在背包页占一格，买卖扣减也按格子数算，会把一格背包吃掉
    store.rawSetInventoryForTest('p', '[{"itemId":"wuzhu","count":99},{"itemId":"dongwupi","count":2}]')
    expect(store.load('p')!.inventory).toEqual([{ itemId: 'dongwupi', count: 2 }])
  })
})

describe('装备栏存档', () => {
  it('三个部位原样读回', () => {
    store = new Store(':memory:')
    store.save('t', PROFILE)
    expect(store.load('t')!.equipped).toEqual(PROFILE.equipped)
  })

  it('那一列存坏了退化成空装备栏，不让坏数据进游戏', () => {
    store = new Store(':memory:')
    store.save('t', PROFILE)
    store.rawSetEquippedForTest('t', '{ 这不是 json')
    expect(store.load('t')!.equipped).toEqual({ weapon: null, armor: null, accessory: null })
  })

  it('部位对不上的一律当空着 —— 存档被改成「护甲栏里插了把剑」时，'
    + '属性照样会算，人物页却会显示成一件穿在身上的兵器', () => {
    store = new Store(':memory:')
    store.save('t', PROFILE)
    store.rawSetEquippedForTest('t', JSON.stringify({ armor: 'tiejian', weapon: 'bujia' }))
    expect(store.load('t')!.equipped).toEqual({ weapon: null, armor: null, accessory: null })
  })

  it('认不出的物品名当空着', () => {
    store = new Store(':memory:')
    store.save('t', PROFILE)
    store.rawSetEquippedForTest('t', JSON.stringify({ weapon: '屠龙刀' }))
    expect(store.load('t')!.equipped.weapon).toBeNull()
  })
})

describe('悬赏存档', () => {
  it('原样读回', () => {
    store = new Store(':memory:')
    store.save('t', PROFILE)
    expect(store.load('t')!.bounty).toEqual(PROFILE.bounty)
  })

  it('没接悬赏时存的是 null', () => {
    store = new Store(':memory:')
    store.save('t', { ...PROFILE, bounty: null })
    expect(store.load('t')!.bounty).toBeNull()
  })

  it('killed 被改大了要夹回上限 —— 领赏只判 >= need，'
    + '不夹的话改一个 999 就等于白送一份赏金', () => {
    store = new Store(':memory:')
    store.save('t', PROFILE)
    store.rawSetBountyForTest('t', JSON.stringify({ id: 'zhuyeqing', killed: 999 }))
    expect(store.load('t')!.bounty!.killed).toBe(5)
  })

  it('认不出的悬赏名当没接', () => {
    store = new Store(':memory:')
    store.save('t', PROFILE)
    store.rawSetBountyForTest('t', JSON.stringify({ id: '屠龙', killed: 1 }))
    expect(store.load('t')!.bounty).toBeNull()
  })
})
