import { describe, it, expect } from 'vitest'
import { clampToRange } from '../shared/aim'
import { BAJUN_EAST } from '../shared/map'
import { CENTER_X, CENTER_Y } from '../shared/constants'

const MAP = BAJUN_EAST
const at = (
  tx: number | undefined, ty: number | undefined,
  px = CENTER_X, py = CENTER_Y, facing = 0, range = 200,
) => clampToRange(MAP, px, py, facing, range, tx, ty)

describe('clampToRange', () => {
  it('射程内的落点原样用', () => {
    expect(at(CENTER_X + 100, CENTER_Y)).toEqual({ x: CENTER_X + 100, y: CENTER_Y })
  })

  it('超程的落点夹到射程端点上，方向不变', () => {
    const p = at(CENTER_X + 1000, CENTER_Y)
    expect(p).toEqual({ x: CENTER_X + 200, y: CENTER_Y })
  })

  it('斜向超程时夹在同一条射线上', () => {
    const p = at(CENTER_X + 600, CENTER_Y + 800)
    expect(Math.hypot(p.x - CENTER_X, p.y - CENTER_Y)).toBeCloseTo(200, 6)
    // 方向一致：夹完之后与原方向的夹角为 0
    expect(Math.atan2(p.y - CENTER_Y, p.x - CENTER_X))
      .toBeCloseTo(Math.atan2(800, 600), 6)
  })

  /**
   * 不需要瞄的招式（远端玩家蓄气时也拿不到落点）退化成「沿朝向的射程端点」。
   * 两个坐标必须**一起**缺才算没带落点 —— 只给一半是非法输入，
   * 协议层已经把它当作不带落点了。
   */
  it('没带落点时退化成沿朝向的射程端点', () => {
    expect(at(undefined, undefined, CENTER_X, CENTER_Y, Math.PI / 2, 150))
      .toEqual({ x: CENTER_X + Math.cos(Math.PI / 2) * 150, y: CENTER_Y + 150 })
  })

  it('只给一半坐标也当没带', () => {
    const want = at(undefined, undefined)
    expect(at(CENTER_X + 50, undefined)).toEqual(want)
    expect(at(undefined, CENTER_Y + 50)).toEqual(want)
  })

  it('落点钳进图内 —— 站在图边朝外放，爆点不该长在谷壁上', () => {
    const p = clampToRange(MAP, 30, 30, Math.PI, 200, -500, -500)
    expect(p.x).toBeGreaterThanOrEqual(0)
    expect(p.y).toBeGreaterThanOrEqual(0)
    const q = clampToRange(MAP, MAP.width - 30, MAP.height - 30, 0, 200, 99999, 99999)
    expect(q.x).toBeLessThanOrEqual(MAP.width)
    expect(q.y).toBeLessThanOrEqual(MAP.height)
  })

  it('落点正好压在自己脚下时不会除以零', () => {
    const p = at(CENTER_X, CENTER_Y)
    expect(Number.isFinite(p.x)).toBe(true)
    expect(Number.isFinite(p.y)).toBe(true)
  })

  /**
   * 协议接受任意有限坐标。|dx| / |dy| 接近 1e308 时，Math.hypot(dx, dy)
   * 会溢出成 Infinity，dx/d 变成 0，落点塌回施法者脚下再被钳进图内。
   * 注意 1e308 单独还不会溢出（hypot ≈ 1.414e308），1.5e308 起才会 ——
   * 所以这里从 1e308 一直测到协议上限 1.7e308 附近。
   */
  it('超大坐标不因 hypot 溢出把落点塌回脚下', () => {
    for (const v of [1e308, 1.5e308, 1.7e308]) {
      const p = at(v, v)
      expect(Number.isFinite(p.x), `${v} x`).toBe(true)
      expect(Number.isFinite(p.y), `${v} y`).toBe(true)
      expect(Math.hypot(p.x - CENTER_X, p.y - CENTER_Y), String(v)).toBeCloseTo(200, 6)
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(MAP.width)
      expect(p.y).toBeLessThanOrEqual(MAP.height)
    }
  })

  it('是纯函数：同样的入参两次结果逐字相同', () => {
    expect(at(CENTER_X + 900, CENTER_Y - 400)).toEqual(at(CENTER_X + 900, CENTER_Y - 400))
  })
})

describe('clampToRange 非有限射程', () => {
  it('NaN / Infinity / 负射程按 0 处理，落点回到施法者', () => {
    const p = CENTER_X + 500
    const q = CENTER_Y + 400
    for (const range of [NaN, Infinity, -1] as any[]) {
      const r = clampToRange(MAP, CENTER_X, CENTER_Y, 0, range, p, q)
      expect(r.x).toBeCloseTo(CENTER_X, 6)
      expect(r.y).toBeCloseTo(CENTER_Y, 6)
    }
  })
})

describe('clampToRange 非有限落点', () => {
  it('NaN 落点当没带 —— 退化成沿朝向的射程端点', () => {
    const want = at(undefined, undefined)
    expect(at(NaN, CENTER_Y)).toEqual(want)
    expect(at(CENTER_X, NaN)).toEqual(want)
    expect(at(NaN, NaN)).toEqual(want)
  })

  it('Infinity 落点同样当没带', () => {
    const want = at(undefined, undefined)
    expect(at(Infinity, CENTER_Y)).toEqual(want)
    expect(at(CENTER_X, -Infinity)).toEqual(want)
  })
})

describe('clampToRange 非有限施法者与朝向', () => {
  const along = (facing: number, px = CENTER_X, py = CENTER_Y) =>
    at(undefined, undefined, px, py, facing)

  it('NaN / Infinity 朝向当 0 —— 退化落点仍是有限坐标', () => {
    const facing0 = along(0)
    expect(along(NaN)).toEqual(facing0)
    expect(along(Infinity)).toEqual(facing0)
  })

  it('NaN / Infinity 施法坐标退化到地图中心，不把 NaN 毒进寻路', () => {
    const cx = MAP.width / 2
    const cy = MAP.height / 2
    expect(along(0, NaN, CENTER_Y)).toEqual({ x: cx + 200, y: cy })
    expect(along(0, CENTER_X, Infinity)).toEqual({ x: cx + 200, y: cy })
  })
})
