import { describe, it, expect } from 'vitest'
import { clampToRange } from '../shared/aim'
import {
  normalizeAimMap,
  aimDistance,
  aimLanding,
  aimLandingInBounds,
  aimUnit,
  aimWithinRange,
  aimLandingInfo,
  aimFxLanding,
  aimFxCompare,
  aimLandingRows,
  aimLandingText,
  aimOverflowAudit,
} from '../shared/aimFuzz'
import type { MapDef } from '../shared/map'
import { BAJUN_EAST } from '../shared/map'
import { CENTER_X, CENTER_Y } from '../shared/constants'

const MAP = { width: 9600, height: 9600 } as MapDef

describe('aimFuzz R1 溢出安全距离与落点包装', () => {
  it('aimDistance 常规值精确、坏分量归零、超大值不溢出', () => {
    expect(aimDistance(3, 4)).toBe(5)
    expect(aimDistance(0, 0)).toBe(0)
    expect(aimDistance(NaN, 1)).toBe(0)
    expect(aimDistance(Infinity, 1)).toBe(0)
    const huge = aimDistance(1e308, 1e308)
    expect(Number.isFinite(huge)).toBe(true)
    expect(huge).toBeGreaterThan(1e308)
    expect(huge).toBeLessThanOrEqual(Number.MAX_VALUE)
  })

  it('normalizeAimMap 坏尺寸退 9600，正常尺寸原样保留', () => {
    expect(normalizeAimMap(MAP)).toEqual({ width: 9600, height: 9600 })
    expect(normalizeAimMap(null)).toEqual({ width: 9600, height: 9600 })
    expect(normalizeAimMap({ width: NaN, height: -1 }))
      .toEqual({ width: 9600, height: 9600 })
  })

  it('aimLanding 委托权威夹取，坏 map 不产 NaN', () => {
    expect(aimLanding(MAP, 4800, 4800, 0, 200, 5000, 4800))
      .toEqual({ x: 5000, y: 4800 })
    expect(aimLanding(null, 4800, 4800, 0, 200, 1e9, 1e9))
      .toEqual(clampToRange(MAP, 4800, 4800, 0, 200, 1e9, 1e9))
    expect(aimLandingInBounds(MAP, aimLanding(null, 4800, 4800, 0, 200, NaN, 5)))
      .toBe(true)
  })

  it('aimLandingInBounds 拒非有限点与坏点，边界算在内', () => {
    expect(aimLandingInBounds(MAP, { x: 0, y: 9600 })).toBe(true)
    expect(aimLandingInBounds(MAP, { x: NaN, y: 1 })).toBe(false)
    expect(aimLandingInBounds(MAP, null)).toBe(false)
    expect(aimLandingInBounds(MAP, { x: 9601, y: 1 })).toBe(false)
  })
})

describe('aimFuzz R2 边界/极值/守门', () => {
  it('aimUnit 单位向量：常规精确、零向量/坏值归零、超大不 NaN', () => {
    expect(aimUnit(3, 4)).toEqual({ x: 0.6, y: 0.8 })
    expect(aimUnit(0, 0)).toEqual({ x: 0, y: 0 })
    expect(aimUnit(NaN, 1)).toEqual({ x: 0, y: 0 })
    const u = aimUnit(1e308, 1e308)
    expect(Number.isFinite(u.x)).toBe(true)
    expect(Math.abs(Math.hypot(u.x, u.y) - 1)).toBeLessThan(1e-12)
  })

  it('aimWithinRange 边界含等号，坏射程/坏坐标关门', () => {
    expect(aimWithinRange(3, 4, 5)).toBe(true)
    expect(aimWithinRange(3, 4, 4.999)).toBe(false)
    expect(aimWithinRange(NaN, 1, 5)).toBe(false)
    expect(aimWithinRange(1, 1, NaN)).toBe(false)
    expect(aimWithinRange(1, 1, -1)).toBe(false)
  })

  it('aimLandingInfo 给出是否超程/是否出界，坏输入仍有限', () => {
    const info = aimLandingInfo(MAP, 4800, 4800, 0, 200, 6000, 4800)
    expect(info.point).toEqual({ x: 5000, y: 4800 })
    expect(info.rangeLimited).toBe(true)
    expect(info.inBounds).toBe(true)
    const far = aimLandingInfo(MAP, 4800, 4800, 0, 200, 1e308, 1e308)
    expect(far.inBounds).toBe(true)
    expect(Number.isFinite(far.point.x)).toBe(true)
  })
})

describe('aimFuzz R3 与既有落点数据集成', () => {
  it('aimFxLanding 与权威 clampToRange 逐位一致', () => {
    const fx = { x: CENTER_X, y: CENTER_Y, facing: 0, tx: CENTER_X + 1000, ty: CENTER_Y }
    expect(aimFxLanding(fx, 200))
      .toEqual(clampToRange(BAJUN_EAST, fx.x, fx.y, fx.facing, 200, fx.tx, fx.ty))
    expect(aimFxLanding(fx, 200)).toEqual({ x: CENTER_X + 200, y: CENTER_Y })
  })

  it('aimFxCompare 脏输入也不漂移，报告射程内判定', () => {
    const good = { x: CENTER_X, y: CENTER_Y, facing: 0, tx: CENTER_X + 100, ty: CENTER_Y }
    const cmp = aimFxCompare(good, 200)
    expect(cmp.matches).toBe(true)
    expect(cmp.inRange).toBe(true)
    const bad = { x: CENTER_X, y: CENTER_Y, facing: NaN, tx: NaN, ty: Infinity }
    const badCmp = aimFxCompare(bad, 200)
    expect(badCmp.matches).toBe(true)
    expect(Number.isFinite(badCmp.point.x)).toBe(true)
  })
})

describe('aimFuzz R4 派生/呈现', () => {
  const fx = { x: CENTER_X, y: CENTER_Y, facing: 0, tx: CENTER_X + 1000, ty: CENTER_Y }

  it('aimLandingRows 四行读数与诊断同源', () => {
    const rows = aimLandingRows(fx, 200)
    expect(rows.map((r) => r.name)).toEqual(['落点', '超程', '射程内', '图内'])
    expect(rows[0].value).toBe('5000, 4800')
    expect(rows[1].value).toBe('是')
    expect(rows[2].value).toBe('否')
    expect(rows[3].value).toBe('是')
    expect(aimLandingRows(null, 200)).toEqual([])
  })

  it('aimLandingText 串联四行', () => {
    const text = aimLandingText(fx, 200)
    expect(text).toContain('落点')
    expect(text).toContain('超程 是')
  })
})

describe('aimFuzz R5 不变量审计', () => {
  it('默认确定性抽查通过全部落点不变量', () => {
    const a = aimOverflowAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.samples).toBeGreaterThan(0)
  })

  it('samples 参数守门：0 / 负数 / 非整数 / 超大数 / 非数字', () => {
    expect(aimOverflowAudit(0).samples).toBe(0)
    expect(aimOverflowAudit(-3).samples).toBe(0)
    expect(aimOverflowAudit(2.5).samples).toBe(0)
    expect(aimOverflowAudit(1e9).samples).toBe(1000)
    expect(aimOverflowAudit('10' as unknown as number).samples).toBe(0)
    expect(aimOverflowAudit(NaN).samples).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(aimOverflowAudit()).toEqual(aimOverflowAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = aimOverflowAudit(40)
    aimOverflowAudit(200)
    const b = aimOverflowAudit(40)
    expect(a).toEqual(b)
  })
})
