import { describe, it, expect } from 'vitest'
import {
  PROVINCES,
  GREATER_W,
  GREATER_H,
  WORLD_CENTER,
  provinceOf,
  provinceAtGrid,
  provinceLevelRange,
  provinceNeighbors,
  provinceAt,
  provinceLocal,
  worldPosOf,
  provinceBands,
  provinceBandAt,
  provinceLabel,
  provinceProductsText,
  provinceBiomeColor,
  provinceLegendRows,
  provinceSummaryText,
  provinceAudit,
  type ProvinceId,
} from '../shared/world/provinces'
import { CENTER_X, CENTER_Y, MAP_W, MAP_H } from '../shared/constants'
import { REGIONS } from '../shared/world/regions'

describe('九域表 PROVINCES', () => {
  it('恰有九域，id 唯一，顺序为北漠/天穹/东莱、西陲/中州/东海、火山/幽墟/南疆', () => {
    expect(PROVINCES.map((p) => p.id)).toEqual([
      'beimo', 'tianqiong', 'donglai',
      'xichui', 'zhongzhou', 'donghai',
      'huoshan', 'youxu', 'nanjiang',
    ])
    expect(new Set(PROVINCES.map((p) => p.id)).size).toBe(9)
  })

  it('每一域都有非空的名字、地貌、势力与风物', () => {
    for (const p of PROVINCES) {
      expect(typeof p.name).toBe('string')
      expect(p.name.length).toBeGreaterThan(0)
      expect(typeof p.biome).toBe('string')
      expect(p.biome.length).toBeGreaterThan(0)
      expect(typeof p.faction).toBe('string')
      expect(p.faction.length).toBeGreaterThan(0)
      expect(typeof p.blurb).toBe('string')
      expect(p.blurb.length).toBeGreaterThan(0)
    }
  })
})

describe('provinceOf 查表', () => {
  it('九个真 id 都查得到对应域', () => {
    for (const p of PROVINCES) expect(provinceOf(p.id)).toBe(p)
  })

  it('中州 named 中州，东海 named 东海', () => {
    expect(provinceOf('zhongzhou')?.name).toBe('中州')
    expect(provinceOf('donghai')?.name).toBe('东海')
  })
})

describe('provinceOf 非法输入守门', () => {
  it.each(['__proto__', 'constructor', 'toString', 'valueOf', 'hasOwnProperty'])(
    '原型链键 %s 不冒充域，返回 null',
    (id) => {
      expect(provinceOf(id)).toBeNull()
    },
  )

  it('非字符串 id 返回 null，不抛错', () => {
    for (const bad of [42, null, undefined, NaN] as unknown[]) {
      expect(provinceOf(bad as string)).toBeNull()
    }
  })
})

describe('provinceAtGrid 非法输入守门', () => {
  it('非整数格栅坐标返回 null，不落到某个真实域', () => {
    for (const [r, c] of [[0.5, 0.5], [1 / 3, 0], [1, 0.5], [1.5, 2], [2, 0.25]] as const) {
      expect(provinceAtGrid(r, c)).toBeNull()
    }
  })

  it('非数字坐标返回 null，不靠 JS 隐式转换命中格子', () => {
    expect(provinceAtGrid('1' as unknown as number, 0)).toBeNull()
    expect(provinceAtGrid(1, '0' as unknown as number)).toBeNull()
  })
})

describe('provinceLevelRange 等级带与极值守门', () => {
  it('九域各有等级带，text 由 min/max 派生', () => {
    for (const p of PROVINCES) {
      const lv = provinceLevelRange(p.id)
      expect(lv).not.toBeNull()
      expect(lv!.min).toBe(p.levelMin)
      expect(lv!.max).toBe(p.levelMax)
      expect(lv!.min).toBeGreaterThan(0)
      expect(lv!.max).toBeGreaterThanOrEqual(lv!.min)
      expect(lv!.text).toBe(`Lv.${p.levelMin}~${p.levelMax}`)
    }
  })

  it('未知 id / 原型链键 / 非字符串一律返回 null', () => {
    for (const bad of ['nope', '', '__proto__', 'constructor', 'toString', 42, null] as unknown[]) {
      expect(provinceLevelRange(bad as string)).toBeNull()
    }
  })
})

describe('provinceNeighbors 四邻与边界', () => {
  it('中州四面都有邻域', () => {
    expect(provinceNeighbors('zhongzhou')).toEqual({
      north: 'tianqiong', south: 'youxu', west: 'xichui', east: 'donghai',
    })
  })

  it('西北角北漠：北与西越界为 null，南与东有邻域', () => {
    expect(provinceNeighbors('beimo')).toEqual({
      north: null, south: 'xichui', west: null, east: 'tianqiong',
    })
  })

  it('东南角南疆：南与东越界为 null，北与西有邻域', () => {
    expect(provinceNeighbors('nanjiang')).toEqual({
      north: 'donghai', south: null, west: 'youxu', east: null,
    })
  })

  it('邻接对称：A 的东邻 B，则 B 的西邻是 A', () => {
    for (const p of PROVINCES) {
      const n = provinceNeighbors(p.id)!
      for (const [dir, other] of Object.entries(n)) {
        if (!other) continue
        const back = provinceNeighbors(other)!
        const opposite = { north: 'south', south: 'north', west: 'east', east: 'west' }[dir]
        expect(back[opposite as keyof typeof back]).toBe(p.id)
      }
    }
  })

  it('未知 id / 原型链键 / 非字符串一律返回 null', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as unknown[]) {
      expect(provinceNeighbors(bad as string)).toBeNull()
    }
  })
})

describe('全域坐标 ↔ 域内坐标', () => {
  it('全域边长 = 3 × 旧图边长，中心落在中州域中心 14400,14400', () => {
    expect(GREATER_W).toBe(3 * MAP_W)
    expect(GREATER_H).toBe(3 * MAP_H)
    expect(WORLD_CENTER).toEqual({ x: 14400, y: 14400 })
    expect(provinceAt(WORLD_CENTER.x, WORLD_CENTER.y)?.id).toBe('zhongzhou')
    expect(provinceLocal(WORLD_CENTER.x, WORLD_CENTER.y)).toEqual({ x: 4800, y: 4800 })
  })

  it('九域中心各自命中本域且 local 恰是 4800,4800', () => {
    for (const p of PROVINCES) {
      const x = p.col * MAP_W + CENTER_X
      const y = p.row * MAP_H + CENTER_Y
      expect(provinceAt(x, y)?.id).toBe(p.id)
      expect(provinceLocal(x, y)).toEqual({ x: CENTER_X, y: CENTER_Y })
    }
  })

  it('worldPosOf 是 provinceAt/provinceLocal 的逆：绕一圈回到原点', () => {
    for (const p of PROVINCES) {
      const pos = worldPosOf(p.id, 1234, 4321)
      expect(pos).not.toBeNull()
      expect(provinceAt(pos!.x, pos!.y)?.id).toBe(p.id)
      expect(provinceLocal(pos!.x, pos!.y)).toEqual({ x: 1234, y: 4321 })
    }
  })

  it('旧地图中心村坐标经 worldPosOf 落到全域中心', () => {
    expect(worldPosOf('zhongzhou', CENTER_X, CENTER_Y)).toEqual(WORLD_CENTER)
  })

  it('全域外的坐标与坏坐标返回 null，不伪造一个域', () => {
    for (const [x, y] of [[-1, 0], [0, -1], [GREATER_W, 0], [0, GREATER_H],
      [NaN, 0], [0, NaN], [Infinity, 0], [0, -Infinity]] as const) {
      expect(provinceAt(x, y)).toBeNull()
      expect(provinceLocal(x, y)).toBeNull()
    }
  })

  it('worldPosOf 对未知 id / 越界 local / 坏 local 返回 null', () => {
    expect(worldPosOf('nope', 1, 1)).toBeNull()
    expect(worldPosOf('__proto__', 1, 1)).toBeNull()
    expect(worldPosOf('zhongzhou', -1, 1)).toBeNull()
    expect(worldPosOf('zhongzhou', MAP_W, 1)).toBeNull()
    expect(worldPosOf('zhongzhou', NaN, 1)).toBeNull()
    expect(worldPosOf('zhongzhou', 1, Infinity)).toBeNull()
  })
})

describe('与既有四带数据的集成', () => {
  it('每域内部沿用同一套四带，id 顺序与 REGIONS 一致', () => {
    const expected = REGIONS.map((r) => r.id)
    for (const p of PROVINCES) expect(provinceBands(p.id)).toEqual(expected)
  })

  it('未知 id 的四带列表为空，不抛错', () => {
    expect(provinceBands('nope')).toEqual([])
    expect(provinceBands('toString')).toEqual([])
  })

  it('域内坐标继续用既有的 ringAt 归带：中心村在竹林', () => {
    expect(provinceBandAt('zhongzhou', CENTER_X, CENTER_Y)).toEqual({
      provinceId: 'zhongzhou', band: 'bamboo',
    })
  })

  it('归带同时带上所属域，换一域同样坐标 band 不变但 provinceId 变', () => {
    expect(provinceBandAt('beimo', CENTER_X, CENTER_Y)).toEqual({
      provinceId: 'beimo', band: 'bamboo',
    })
  })

  it('坏 id / 坏 local 坐标返回 null，不产出半个结果', () => {
    expect(provinceBandAt('nope', CENTER_X, CENTER_Y)).toBeNull()
    expect(provinceBandAt('zhongzhou', NaN, CENTER_Y)).toBeNull()
    expect(provinceBandAt('zhongzhou', -1, CENTER_Y)).toBeNull()
    expect(provinceBandAt('zhongzhou', MAP_W, CENTER_Y)).toBeNull()
  })
})

describe('九域派生文案与图例', () => {
  it('provinceLabel 是地名 + 等级带，与 provinceLevelRange 同源', () => {
    for (const p of PROVINCES) {
      expect(provinceLabel(p.id)).toBe(`${p.name} · Lv.${p.levelMin}~${p.levelMax}`)
    }
    expect(provinceLabel('zhongzhou')).toBe('中州 · Lv.1~10')
  })

  it('provinceLabel 对坏 id 返回空串，不抛错', () => {
    for (const bad of ['nope', '__proto__', 'constructor', 42, null] as unknown[]) {
      expect(provinceLabel(bad as string)).toBe('')
    }
  })

  it('provinceProductsText 用顿号串起物产，坏 id 为空串', () => {
    expect(provinceProductsText('zhongzhou')).toBe('五谷、丝绸、瓷器')
    expect(provinceProductsText('nope')).toBe('')
    expect(provinceProductsText('toString')).toBe('')
  })

  it('provinceBiomeColor 给每域一个有限色值，坏 id 与原型键回退灰', () => {
    const seen = new Set<number>()
    for (const p of PROVINCES) {
      const c = provinceBiomeColor(p.id)
      expect(Number.isFinite(c)).toBe(true)
      expect(c).toBeGreaterThan(0)
      seen.add(c)
    }
    expect(seen.size).toBe(9)
    expect(provinceBiomeColor('nope')).toBe(0x888888)
    expect(provinceBiomeColor('constructor')).toBe(0x888888)
  })

  it('provinceLegendRows 九行，id/色值/等级文案与表一致', () => {
    const rows = provinceLegendRows()
    expect(rows).toHaveLength(9)
    expect(rows.map((r) => r.id)).toEqual(PROVINCES.map((p) => p.id))
    for (let i = 0; i < rows.length; i++) {
      expect(rows[i].name).toBe(PROVINCES[i].name)
      expect(rows[i].biome).toBe(PROVINCES[i].biome)
      expect(rows[i].fill).toBe(provinceBiomeColor(PROVINCES[i].id))
      expect(rows[i].levelText).toBe(`Lv.${PROVINCES[i].levelMin}~${PROVINCES[i].levelMax}`)
    }
  })

  it('provinceSummaryText 一行列出九域，确定性且改表即改文', () => {
    const text = provinceSummaryText()
    expect(text).toBe(provinceSummaryText())
    expect(text.startsWith('九域图志：')).toBe(true)
    for (const p of PROVINCES) expect(text).toContain(p.name)
  })
})

describe('provinceAudit 不变量审计', () => {
  it('默认九域表通过全部不变量', () => {
    const a = provinceAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.count).toBe(9)
  })

  it('重复 id 被点名', () => {
    const bad = PROVINCES.map((p, i) => (i === 8 ? { ...p, id: PROVINCES[0].id } : p))
    const a = provinceAudit(bad)
    expect(a.ok).toBe(false)
    expect(a.mismatch.some((m) => m.includes('duplicate'))).toBe(true)
  })

  it('格栅坐标重复或缺格被点名', () => {
    const bad = PROVINCES.map((p, i) => (i === 4 ? { ...p, row: 0, col: 0 } : p))
    const a = provinceAudit(bad)
    expect(a.ok).toBe(false)
    expect(a.mismatch.some((m) => m.includes('grid'))).toBe(true)
  })

  it('空物产与非法等级带被分别点名', () => {
    const bad = PROVINCES.map((p, i) => (
      i === 0 ? { ...p, products: [] as string[], levelMin: 40, levelMax: 5 } : p
    ))
    const a = provinceAudit(bad)
    expect(a.ok).toBe(false)
    expect(a.mismatch.some((m) => m.includes('products'))).toBe(true)
    expect(a.mismatch.some((m) => m.includes('level'))).toBe(true)
  })

  it('空 id / 空势力 / 空风物 / 空物产条目被点名', () => {
    const bad = PROVINCES.map((p, i) => (
      i === 0 ? { ...p, id: '' as ProvinceId, faction: '', blurb: '', products: [''] } : p
    ))
    const a = provinceAudit(bad)
    expect(a.ok).toBe(false)
    expect(a.mismatch.some((m) => m.includes('id'))).toBe(true)
    expect(a.mismatch.some((m) => m.includes('faction'))).toBe(true)
    expect(a.mismatch.some((m) => m.includes('blurb'))).toBe(true)
    expect(a.mismatch.some((m) => m.includes('products'))).toBe(true)
  })

  it('未知地貌缺色板被点名', () => {
    const bad = PROVINCES.map((p, i) => (i === 0 ? { ...p, biome: '未知地貌' } : p))
    const a = provinceAudit(bad)
    expect(a.ok).toBe(false)
    expect(a.mismatch.some((m) => m.includes('palette'))).toBe(true)
  })

  it('确定性：两次审计结果逐字段相同', () => {
    expect(provinceAudit()).toEqual(provinceAudit())
  })
})

describe('provinceAtGrid 按格栅索引定位', () => {
  it('3×3 格栅的九个坐标各命中一域，中心是中州', () => {
    const seen: ProvinceId[] = []
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const p = provinceAtGrid(row, col)
        expect(p).not.toBeNull()
        seen.push(p!.id)
      }
    }
    expect(seen).toEqual(PROVINCES.map((p) => p.id))
    expect(provinceAtGrid(1, 1)?.id).toBe('zhongzhou')
  })
})
