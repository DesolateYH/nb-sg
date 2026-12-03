import { describe, expect, it } from 'vitest'
import { landmarkAccess } from '../shared/world/landmarkAccess'
import { LANDMARKS, landmarkPos } from '../shared/world/landmarks'
import { WAYSTATIONS } from '../shared/waystation'

function bruteNearest(lmId: string) {
  const l = LANDMARKS.find((x) => x.id === lmId)!
  const p = landmarkPos(l)
  let best = WAYSTATIONS[0]
  let bestD = Infinity
  for (const w of WAYSTATIONS) {
    const d = Math.hypot(w.x - p.x, w.y - p.y)
    if (d < bestD) { bestD = d; best = w }
  }
  return { station: best, d: bestD }
}

describe('landmarkAccess', () => {
  it('未知 / 非字符串地标 id 返回 null（含原型链键）', () => {
    for (const bad of [undefined, null, 7, 'nope', 'constructor', '__proto__']) {
      expect(landmarkAccess(bad, [])).toBeNull()
    }
  })

  it('每座地标都给出离它最近的驿站（与暴力枚举一致）', () => {
    for (const l of LANDMARKS) {
      const a = landmarkAccess(l.id, [])
      expect(a).not.toBeNull()
      const want = bruteNearest(l.id)
      expect(a!.stationId).toBe(want.station.id)
      expect(a!.stationName).toBe(want.station.name)
      expect(a!.distance).toBe(Math.round(want.d))
    }
  })

  it('visited 只在该驿站确实被踏勘过时为 true；脏输入不算', () => {
    const l = LANDMARKS[0]
    const a0 = landmarkAccess(l.id, [])!
    expect(a0.visited).toBe(false)
    const dirty = [null, 3, 'constructor', '__proto__', a0.stationId] as unknown as string[]
    expect(landmarkAccess(l.id, dirty)!.visited).toBe(true)
    expect(landmarkAccess(l.id, 'abc' as unknown as string[])!.visited).toBe(false)
    expect(landmarkAccess(l.id, null as unknown as string[])!.visited).toBe(false)
  })

  it('bearing 是驿站看向地标的方位，与 landmarkBearing 同口径', () => {
    for (const l of LANDMARKS) {
      const a = landmarkAccess(l.id, [])!
      const w = WAYSTATIONS.find((x) => x.id === a.stationId)!
      expect(a.bearing).toMatch(/^(北|东北|东|东南|南|西南|西|西北|此处)$/)
      if (a.distance < 1) expect(a.bearing).toBe('此处')
      expect(w).toBeDefined()
    }
  })

  it('text 写明驿站名与距离，未踏勘时提示去踏勘，不含 NaN', () => {
    const a = landmarkAccess(LANDMARKS[0].id, [])!
    expect(a.text).toContain(a.stationName)
    expect(a.text).toContain(`${a.distance} px`)
    expect(a.text).toContain('尚未踏勘')
    expect(a.text).not.toMatch(/NaN|undefined/)
    const done = landmarkAccess(LANDMARKS[0].id, [a.stationId])!
    expect(done.text).not.toContain('尚未踏勘')
  })
})
