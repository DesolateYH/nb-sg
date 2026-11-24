import { describe, it, expect } from 'vitest'
import {
  OASES,
  duneHeightAt,
  duneResistanceAt,
  nearestOasis,
  desertTravelCost,
  inDesert,
  sandstormAt,
  desertSupplyNeed,
  duneSlopeAt,
  DESERT_PROVINCE,
  desertWorldOasis,
  desertAtWorld,
  desertTravelCostWorld,
  nearestOasisWorld,
  sandstormLevel,
  sandstormText,
  oasisText,
  desertTravelText,
  desertLegendRows,
  desertSummaryText,
  desertAudit,
} from '../shared/world/desertExpanse'
import {
  worldPosOf,
  provinceAt,
  WORLD_CENTER,
} from '../shared/world/provinces'
import { MAP_W, MAP_H } from '../shared/constants'

describe('沙域边界极值守门', () => {
  it('inDesert 只认图内有限坐标', () => {
    expect(inDesert(0, 0)).toBe(true)
    expect(inDesert(MAP_W, MAP_H)).toBe(true)
    expect(inDesert(-1, 0)).toBe(false)
    expect(inDesert(0, MAP_H + 1)).toBe(false)
    expect(inDesert(NaN, 0)).toBe(false)
    expect(inDesert(Infinity, 0)).toBe(false)
  })

  it('域外坐标的高度/阻力归零，不产出一个假的沙丘', () => {
    expect(duneHeightAt(-1, 0)).toBe(0)
    expect(duneHeightAt(MAP_W + 1, 0)).toBe(0)
    expect(duneHeightAt(0, NaN)).toBe(0)
    expect(duneResistanceAt(-1, 0)).toBe(1)
    expect(duneResistanceAt(Infinity, 0)).toBe(1)
  })

  it('域外坐标找不到绿洲，也不会算出跋涉代价', () => {
    expect(nearestOasis(-1, 0)).toBeNull()
    expect(nearestOasis(MAP_W + 1, MAP_H)).toBeNull()
    expect(desertTravelCost(-1, 0, 100, 100)).toBe(0)
    expect(desertTravelCost(0, 0, MAP_W + 1, 0)).toBe(0)
    expect(desertTravelCost(NaN, 0, 1, 1)).toBe(0)
  })

  it('贴着图边缘的坡度与代价不因邻点越界而暴涨', () => {
    // 取差分用的 x+1 / y+1 必须夹在图内，否则边界点的"邻点"被当作 0
    // 会凭空造出一道陡崖，把跋涉代价放大几百倍
    expect(duneSlopeAt(MAP_W, 1000)).toBeLessThan(0.01)
    expect(duneSlopeAt(1000, MAP_H)).toBeLessThan(0.01)
    const edgeCost = desertTravelCost(MAP_W - 0.5, 1000, MAP_W - 0.5, 2000)
    expect(edgeCost).toBeLessThan(3000)
    expect(desertSupplyNeed(edgeCost)).toBeLessThan(20)
  })

  it('极大有限坐标不溢出成 Infinity 代价', () => {
    expect(desertTravelCost(0, 0, Number.MAX_VALUE, 0)).toBe(0)
    expect(duneHeightAt(Number.MAX_VALUE, 0)).toBe(0)
  })
})

describe('sandstormAt 沙暴锋面', () => {
  it('风险恒在 0..1，确定性，随时间推移', () => {
    const a = sandstormAt(1200, 3400, 0)
    expect(Number.isFinite(a)).toBe(true)
    expect(a).toBeGreaterThanOrEqual(0)
    expect(a).toBeLessThanOrEqual(1)
    expect(sandstormAt(1200, 3400, 0)).toBe(a)
    const samples = new Set<number>()
    for (let t = 0; t < 60; t += 5) samples.add(sandstormAt(1200, 3400, t))
    expect(samples.size).toBeGreaterThan(1)
  })

  it('坏 tick / 域外坐标返回 0，不假装沙暴', () => {
    expect(sandstormAt(1200, 3400, NaN)).toBe(0)
    expect(sandstormAt(1200, 3400, -1)).toBe(0)
    expect(sandstormAt(1200, 3400, Infinity)).toBe(0)
    expect(sandstormAt(-1, 0, 5)).toBe(0)
  })
})

describe('desertSupplyNeed 补给消耗', () => {
  it('按跋涉代价整格向上取水量，0 与坏值返回 0', () => {
    expect(desertSupplyNeed(0)).toBe(0)
    expect(desertSupplyNeed(-5)).toBe(0)
    expect(desertSupplyNeed(NaN)).toBe(0)
    expect(desertSupplyNeed(1)).toBe(1)
    expect(desertSupplyNeed(501)).toBe(2)
  })

  it('补给有上限，极端代价不会要求无限水', () => {
    expect(desertSupplyNeed(Number.MAX_VALUE)).toBe(99)
    expect(desertSupplyNeed(Infinity)).toBe(99)
    expect(desertSupplyNeed(1e9)).toBe(99)
  })
})

describe('与九域坐标系统集成', () => {
  it('沙漠归属北漠域，绿洲局部坐标经 worldPosOf 落到全域', () => {
    expect(DESERT_PROVINCE).toBe('beimo')
    for (const o of OASES) {
      const world = desertWorldOasis(o)
      expect(world).toEqual(worldPosOf('beimo', o.x, o.y))
      expect(provinceAt(world.x, world.y)?.id).toBe('beimo')
    }
  })

  it('全域坐标上的沙暴风险只在北漠非零，且与局部计算一致', () => {
    const local = { x: 1200, y: 3400 }
    const world = worldPosOf('beimo', local.x, local.y)!
    expect(desertAtWorld(world.x, world.y, 7))
      .toBe(sandstormAt(local.x, local.y, 7))
    // 中州是全域中心，不属于沙漠
    expect(desertAtWorld(WORLD_CENTER.x, WORLD_CENTER.y, 7)).toBe(0)
    expect(desertAtWorld(NaN, 0, 7)).toBe(0)
  })

  it('跨域跋涉代价返回 null，域内与局部口径一致', () => {
    const a = worldPosOf('beimo', 100, 200)!
    const b = worldPosOf('beimo', 300, 400)!
    expect(desertTravelCostWorld(a.x, a.y, b.x, b.y))
      .toBe(desertTravelCost(100, 200, 300, 400))
    expect(desertTravelCostWorld(a.x, a.y, WORLD_CENTER.x, WORLD_CENTER.y)).toBeNull()
    expect(desertTravelCostWorld(NaN, 0, b.x, b.y)).toBeNull()
  })

  it('全域最近绿洲带全域距离，站在绿洲上距离 0', () => {
    for (const o of OASES) {
      const world = desertWorldOasis(o)
      const found = nearestOasisWorld(world.x, world.y)
      expect(found?.oasis.id).toBe(o.id)
      expect(found?.distance).toBe(0)
    }
    expect(nearestOasisWorld(WORLD_CENTER.x, WORLD_CENTER.y)).toBeNull()
  })
})

describe('沙漠派生文案与图例', () => {
  it('sandstormLevel 按风险分三档，坏值退到晴沙', () => {
    expect(sandstormLevel(0)).toBe('clear')
    expect(sandstormLevel(0.34)).toBe('clear')
    expect(sandstormLevel(0.35)).toBe('breeze')
    expect(sandstormLevel(0.69)).toBe('breeze')
    expect(sandstormLevel(0.7)).toBe('storm')
    expect(sandstormLevel(1)).toBe('storm')
    expect(sandstormLevel(NaN)).toBe('clear')
    expect(sandstormLevel(-1)).toBe('clear')
    expect(sandstormLevel(Infinity)).toBe('storm')
  })

  it('sandstormText 与档位同源', () => {
    expect(sandstormText(sandstormLevel(0))).toBe('晴沙')
    expect(sandstormText(sandstormLevel(0.5))).toBe('扬沙')
    expect(sandstormText(sandstormLevel(0.9))).toBe('沙暴')
  })

  it('oasisText 写出绿洲名与供水量', () => {
    for (const o of OASES) {
      const text = oasisText(o)
      expect(text).toContain(o.name)
      expect(text).toContain(String(o.water))
    }
  })

  it('desertTravelText 把代价与补给写成一行，坏值也有兜底', () => {
    expect(desertTravelText(1234.6, 3)).toBe('跋涉 1235 步，需水 3')
    expect(desertTravelText(0, 0)).toBe('跋涉 0 步，需水 0')
    expect(desertTravelText(NaN, NaN)).toBe('无法估算跋涉')
  })

  it('desertLegendRows 三档齐全且色值唯一', () => {
    const rows = desertLegendRows()
    expect(rows.map((r) => r.level)).toEqual(['clear', 'breeze', 'storm'])
    expect(new Set(rows.map((r) => r.fill)).size).toBe(3)
    for (const r of rows) expect(sandstormText(r.level)).toBe(r.label)
  })

  it('desertSummaryText 一行列尽绿洲，确定性', () => {
    const text = desertSummaryText()
    expect(text).toBe(desertSummaryText())
    expect(text).toContain('北漠')
    for (const o of OASES) expect(text).toContain(o.name)
  })
})

describe('desertAudit 不变量审计', () => {
  it('默认确定性抽查通过全部不变量', () => {
    const a = desertAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.samples).toBeGreaterThan(0)
  })

  it('samples 参数守门：0 / 负数 / 非整数 / 超大数', () => {
    expect(desertAudit(0).samples).toBe(0)
    expect(desertAudit(-3).samples).toBe(0)
    expect(desertAudit(2.5).samples).toBe(0)
    expect(desertAudit(1e9).samples).toBe(1000)
    expect(desertAudit('10' as unknown as number).samples).toBe(0)
    expect(desertAudit(NaN).samples).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(desertAudit()).toEqual(desertAudit())
  })

  it('每次从同一种子起步，不被上次调用带偏', () => {
    const a = desertAudit(40)
    desertAudit(200)
    const b = desertAudit(40)
    expect(a).toEqual(b)
  })
})

describe('duneHeightAt 沙丘高度场', () => {
  it('由坐标确定性派生，取值有界且两次调用一致', () => {
    for (const [x, y] of [[0, 0], [1234, 5678], [4800, 4800], [MAP_W, MAP_H]] as const) {
      const h = duneHeightAt(x, y)
      expect(Number.isFinite(h)).toBe(true)
      expect(h).toBeGreaterThanOrEqual(-1)
      expect(h).toBeLessThanOrEqual(1)
      expect(h).toBe(duneHeightAt(x, y))
    }
  })

  it('不同位置有不同的丘高，不是一条常数', () => {
    const heights = new Set<number>()
    for (let x = 0; x < MAP_W; x += 200) heights.add(duneHeightAt(x, 1000))
    expect(heights.size).toBeGreaterThan(10)
  })
})

describe('duneResistanceAt 跋涉阻力', () => {
  it('恒不小于 1 且有限：沙丘只会让路更难走', () => {
    for (let x = 0; x < MAP_W; x += 300) {
      const r = duneResistanceAt(x, 2000)
      expect(Number.isFinite(r)).toBe(true)
      expect(r).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('OASES 绿洲表', () => {
  it('有若干绿洲，id 唯一、坐标在图内、补给为正', () => {
    expect(OASES.length).toBeGreaterThanOrEqual(3)
    expect(new Set(OASES.map((o) => o.id)).size).toBe(OASES.length)
    for (const o of OASES) {
      expect(o.name.length).toBeGreaterThan(0)
      expect(o.x).toBeGreaterThanOrEqual(0)
      expect(o.x).toBeLessThanOrEqual(MAP_W)
      expect(o.y).toBeGreaterThanOrEqual(0)
      expect(o.y).toBeLessThanOrEqual(MAP_H)
      expect(o.water).toBeGreaterThan(0)
    }
  })
})

describe('nearestOasis 最近绿洲', () => {
  it('站在绿洲上，最近的就是自己，距离 0', () => {
    for (const o of OASES) {
      const found = nearestOasis(o.x, o.y)
      expect(found?.oasis.id).toBe(o.id)
      expect(found?.distance).toBe(0)
    }
  })

  it('两点之间取更近的那一座', () => {
    const a = OASES[0]
    const b = OASES[1]
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    const found = nearestOasis(mid.x, mid.y)
    expect(found).not.toBeNull()
    expect(found!.distance).toBeLessThanOrEqual(
      Math.hypot(a.x - b.x, a.y - b.y) / 2,
    )
  })
})

describe('desertTravelCost 跋涉代价', () => {
  it('代价随距离增长，来回路费相同', () => {
    const short = desertTravelCost(0, 0, 100, 0)
    const long = desertTravelCost(0, 0, 1000, 0)
    expect(short).toBeGreaterThan(0)
    expect(long).toBeGreaterThan(short)
    expect(desertTravelCost(0, 0, 1000, 0)).toBe(long)
    expect(desertTravelCost(1000, 0, 0, 0)).toBe(long)
  })

  it('代价不低于直线距离（阻力只增不减）', () => {
    for (const [x, y] of [[0, 0], [100, 200], [4800, 4800]] as const) {
      const dist = Math.hypot(x, y)
      const cost = desertTravelCost(0, 0, x, y)
      expect(cost).toBeGreaterThanOrEqual(dist)
    }
  })
})
