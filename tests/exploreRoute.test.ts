import { describe, expect, it } from 'vitest'
import { exploreRoute } from '../shared/world/exploreRoute'
import { WAYSTATIONS } from '../shared/waystation'

const start = { x: 4970, y: 4800 }

describe('exploreRoute', () => {
  it('起点坐标非有限时返回空路线', () => {
    expect(exploreRoute(NaN, 0, []).steps).toEqual([])
    expect(exploreRoute(0, Infinity, []).steps).toEqual([])
    expect(exploreRoute(0, Infinity, []).totalPx).toBe(0)
  })

  it('全部踏勘过时路线为空', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    expect(exploreRoute(start.x, start.y, all).steps).toEqual([])
  })

  it('恰好经过每座未踏勘的驿站一次，已踏勘的不经过', () => {
    const visited = [WAYSTATIONS[0].id, WAYSTATIONS[1].id]
    const r = exploreRoute(start.x, start.y, visited)
    const ids = r.steps.map((s) => s.stationId).sort()
    const want = WAYSTATIONS.map((w) => w.id).filter((id) => !visited.includes(id)).sort()
    expect(ids).toEqual(want)
  })

  it('每一步都是剩余驿站里离当前位置最近的那一座（贪心最近邻）', () => {
    const r = exploreRoute(start.x, start.y, [])
    let cx = start.x
    let cy = start.y
    const remain = new Set(WAYSTATIONS.map((w) => w.id))
    for (const step of r.steps) {
      let bestD = Infinity
      for (const id of remain) {
        const w = WAYSTATIONS.find((x) => x.id === id)!
        bestD = Math.min(bestD, Math.hypot(w.x - cx, w.y - cy))
      }
      const w = WAYSTATIONS.find((x) => x.id === step.stationId)!
      expect(Math.round(Math.hypot(w.x - cx, w.y - cy))).toBe(step.legPx)
      expect(Math.hypot(w.x - cx, w.y - cy)).toBeLessThanOrEqual(bestD + 1e-9)
      remain.delete(w.id)
      cx = w.x
      cy = w.y
    }
  })

  it('order 从 1 连续编号，totalPx 等于各段 legPx 之和', () => {
    const r = exploreRoute(start.x, start.y, [])
    r.steps.forEach((s, i) => expect(s.order).toBe(i + 1))
    expect(r.totalPx).toBe(r.steps.reduce((a, s) => a + s.legPx, 0))
  })

  it('脏 visited 不抛错、不重复计入', () => {
    const dirty = [null, 3, 'constructor', '__proto__', WAYSTATIONS[0].id, WAYSTATIONS[0].id] as unknown as string[]
    const r = exploreRoute(start.x, start.y, dirty)
    expect(r.steps.length).toBe(WAYSTATIONS.length - 1)
    expect(r.steps.some((s) => s.stationId === WAYSTATIONS[0].id)).toBe(false)
    const nonArr = exploreRoute(start.x, start.y, 'abc' as unknown as string[])
    expect(nonArr.steps.length).toBe(WAYSTATIONS.length)
  })

  it('text 写明序号、驿站名与段距，不含 NaN', () => {
    const r = exploreRoute(start.x, start.y, [])
    for (const s of r.steps) {
      expect(s.text).toBe(`第 ${s.order} 站：${s.stationName}，约 ${s.legPx} px`)
      expect(s.text).not.toMatch(/NaN|undefined/)
    }
  })
})
