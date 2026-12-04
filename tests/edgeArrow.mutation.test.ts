import { describe, expect, it } from 'vitest'
import { edgeArrow, type EdgeArrowView } from '../client/render/edgeArrow'

// 视口 390、默认留白 24：留白框是投影空间的 [24, 366] × [24, 366]
const VIEW = { x: 0, y: 0, w: 390, h: 390 }
const base = (): EdgeArrowView => ({
  view: { ...VIEW }, tx: 900, ty: 300, sx: 190, sy: 300,
})

describe('edgeArrow 变异硬化', () => {
  it('视口、目标、自身坐标任一非有限都不画箭头', () => {
    expect(edgeArrow(base())).not.toBeNull()
    for (const bad of [Infinity, NaN]) {
      for (const k of ['x', 'y', 'w', 'h'] as const) {
        const a = base()
        a.view[k] = bad
        expect(edgeArrow(a), `view.${k}=${bad}`).toBeNull()
      }
      for (const k of ['tx', 'ty', 'sx', 'sy'] as const) {
        const a = base()
        a[k] = bad
        expect(edgeArrow(a), `${k}=${bad}`).toBeNull()
      }
    }
  })

  it('目标恰好压在留白框四条边上仍算可见，不画箭头', () => {
    const at = (tx: number, ty: number) => edgeArrow({ view: { ...VIEW }, tx, ty, sx: 0, sy: 0 })
    expect(at(24, 300)).toBeNull() // 左边：px == minX（ty=300 → 屏幕 y=180）
    expect(at(366, 300)).toBeNull() // 右边：px == maxX
    expect(at(195, 40)).toBeNull() // 上边：屏幕 y == minY == 24
    expect(at(195, 610)).toBeNull() // 下边：屏幕 y == maxY == 366
  })

  it('留白为 0 是合法值，目标在视口外仍画箭头', () => {
    expect(edgeArrow({ ...base(), pad: 0 })).not.toBeNull()
  })
})
