import { describe, it, expect } from 'vitest'
import {
  PROVINCES,
  provinceOf,
  provinceAtGrid,
  provinceLevelRange,
  provinceNeighbors,
  type ProvinceId,
} from '../shared/world/provinces'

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
