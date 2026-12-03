import { describe, expect, it } from 'vitest'
import { landmarkTour } from '../shared/world/landmarkTour'
import { LANDMARKS, landmarkPos } from '../shared/world/landmarks'

const origin = { x: 4970, y: 4800 }

describe('landmarkTour', () => {
  it('非有限起点返回空路线', () => {
    expect(landmarkTour(NaN, 0, []).steps).toEqual([])
    expect(landmarkTour(0, Infinity, []).totalPx).toBe(0)
  })

  it('全部认过时为空', () => {
    expect(landmarkTour(origin.x, origin.y, LANDMARKS.map((l) => l.id)).steps).toEqual([])
  })

  it('恰好经过每处未认的地标一次，已认的不经过', () => {
    const seen = [LANDMARKS[0].id, LANDMARKS[3].id]
    const r = landmarkTour(origin.x, origin.y, seen)
    const ids = r.steps.map((s) => s.landmarkId).sort()
    const want = LANDMARKS.map((l) => l.id).filter((id) => !seen.includes(id)).sort()
    expect(ids).toEqual(want)
  })

  it('每一步都是剩余地标里离当前位置最近的那一处（贪心最近邻）', () => {
    const r = landmarkTour(origin.x, origin.y, [])
    let cx = origin.x
    let cy = origin.y
    const remain = new Set(LANDMARKS.map((l) => l.id))
    for (const step of r.steps) {
      let bestD = Infinity
      for (const id of remain) {
        const l = LANDMARKS.find((x) => x.id === id)!
        const p = landmarkPos(l)
        bestD = Math.min(bestD, Math.hypot(p.x - cx, p.y - cy))
      }
      const l = LANDMARKS.find((x) => x.id === step.landmarkId)!
      const p = landmarkPos(l)
      expect(Math.hypot(p.x - cx, p.y - cy)).toBeLessThanOrEqual(bestD + 1e-9)
      expect(step.legPx).toBe(Math.round(Math.hypot(p.x - cx, p.y - cy)))
      remain.delete(l.id)
      cx = p.x
      cy = p.y
    }
  })

  it('order 连续编号，totalPx 等于各段之和', () => {
    const r = landmarkTour(origin.x, origin.y, [])
    r.steps.forEach((s, i) => expect(s.order).toBe(i + 1))
    expect(r.totalPx).toBe(r.steps.reduce((a, s) => a + s.legPx, 0))
  })

  it('脏 seen 不抛错；非数组按全未认', () => {
    const dirty = [null, 3, 'constructor', '__proto__', LANDMARKS[0].id] as unknown as string[]
    expect(landmarkTour(origin.x, origin.y, dirty).steps.length).toBe(LANDMARKS.length - 1)
    expect(landmarkTour(origin.x, origin.y, 'abc' as unknown as string[]).steps.length).toBe(LANDMARKS.length)
  })

  it('text 写明序号、地标名与段距，不含 NaN', () => {
    for (const s of landmarkTour(origin.x, origin.y, []).steps) {
      expect(s.text).toBe(`第 ${s.order} 处：${s.landmarkName}，约 ${s.legPx} px`)
      expect(s.text).not.toMatch(/NaN|undefined/)
    }
  })
})
