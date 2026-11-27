import { describe, expect, it } from 'vitest'
import { edgeArrow } from '../client/render/edgeArrow'
import { Y_SCALE } from '../client/render/project'

/**
 * 锁定目标出画时的边缘箭头（mobile-touch-support §4.3 补偿 2）。
 * 竖屏横向只看得到 ±210 世界单位，而游侠射程 330 —— 目标常在你打得到、
 * 却看不见的地方。这一层沿方向指过去并报距离。纯函数，node 直接测。
 */

const view = { x: 0, y: 0, w: 390, h: 390 }

describe('edgeArrow', () => {
  it('目标在视口内（含留白）时不画箭头', () => {
    expect(edgeArrow({
      view, tx: 200, ty: 100 / Y_SCALE, sx: 195, sy: 100 / Y_SCALE,
    })).toBeNull()
  })

  it('目标在右侧画面外时，箭头落在右缘、方向朝右、距离正确', () => {
    const a = edgeArrow({
      view, tx: 900, ty: 195 / Y_SCALE, sx: 190, sy: 195 / Y_SCALE,
    })
    expect(a).not.toBeNull()
    expect(a!.x).toBeGreaterThan(view.w - 40)
    expect(a!.x).toBeLessThanOrEqual(view.w - 20)
    expect(Math.abs(a!.angle)).toBeLessThan(0.01)
    expect(a!.distance).toBe('710')
  })

  it('目标在上方画面外时，箭头落在上缘、方向朝上', () => {
    const a = edgeArrow({
      view, tx: 195, ty: -400 / Y_SCALE, sx: 195, sy: 100 / Y_SCALE,
    })
    expect(a).not.toBeNull()
    expect(a!.y).toBeLessThan(40)
    expect(a!.angle).toBeCloseTo(-Math.PI / 2, 2)
  })

  it('箭头位置是屏幕局部坐标（已减掉 view.x/y），相机滚动后仍贴边', () => {
    const moved = { x: 5000, y: 2000, w: 390, h: 390 }
    const a = edgeArrow({
      view: moved, tx: 5000 + 900, ty: 2000 / Y_SCALE, sx: 5000 + 190, sy: 100 / Y_SCALE,
    })
    expect(a).not.toBeNull()
    expect(a!.x).toBeGreaterThan(moved.w - 40)
  })

  it('非有限输入一律返回 null，不产出 NaN 坐标/角度', () => {
    expect(edgeArrow({
      view, tx: NaN, ty: 100, sx: 0, sy: 0,
    })).toBeNull()
    expect(edgeArrow({
      view, tx: 900, ty: Infinity, sx: 0, sy: 0,
    })).toBeNull()
    expect(edgeArrow({
      view: { x: 0, y: 0, w: NaN, h: 390 }, tx: 900, ty: 100, sx: 0, sy: 0,
    })).toBeNull()
  })

  it('坐标本身有限但相减溢出时，距离文案不能是 Infinity', () => {
    const a = edgeArrow({
      view, tx: 1e308, ty: 1e308, sx: -1e308, sy: -1e308,
    })
    expect(a, '极大有限坐标仍应画得出箭头').not.toBeNull()
    expect(a!.distance, '距离文案不能溢出成 Infinity').not.toBe('Infinity')
    expect(Number.isFinite(Number(a!.distance)), '距离文案必须能被解析为有限数').toBe(true)
  })
})
