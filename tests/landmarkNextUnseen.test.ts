import { describe, expect, it } from 'vitest'
import { landmarkNextUnseen } from '../shared/world/landmarkNextUnseen'
import { LANDMARKS, landmarkPos, landmarkBearing } from '../shared/world/landmarks'

const origin = { x: 4970, y: 4800 }

describe('landmarkNextUnseen', () => {
  it('非有限坐标返回 null', () => {
    expect(landmarkNextUnseen(NaN, 0, [])).toBeNull()
    expect(landmarkNextUnseen(0, Infinity, [])).toBeNull()
  })

  it('全部认过时返回 null', () => {
    const all = LANDMARKS.map((l) => l.id)
    expect(landmarkNextUnseen(origin.x, origin.y, all)).toBeNull()
  })

  it('只从未认过的地标里挑，且是离给定坐标最近的那一处（与暴力枚举一致）', () => {
    const seen = [LANDMARKS[0].id, LANDMARKS[1].id]
    const got = landmarkNextUnseen(origin.x, origin.y, seen)!
    expect(seen).not.toContain(got.landmarkId)
    let bestId = ''
    let bestD = Infinity
    for (const l of LANDMARKS) {
      if (seen.includes(l.id)) continue
      const p = landmarkPos(l)
      const d = Math.hypot(p.x - origin.x, p.y - origin.y)
      if (d < bestD) { bestD = d; bestId = l.id }
    }
    expect(got.landmarkId).toBe(bestId)
    expect(got.distance).toBe(Math.round(bestD))
  })

  it('方位与 landmarkBearing 同口径（从给定坐标看过去）', () => {
    const got = landmarkNextUnseen(origin.x, origin.y, [])!
    expect(got.bearing).toBe(landmarkBearing(got.landmarkId, origin.x, origin.y))
  })

  it('脏 seen 不抛错：非数组按全未认；未知 id 不影响挑选', () => {
    const a = landmarkNextUnseen(origin.x, origin.y, 'abc' as unknown as string[])!
    const b = landmarkNextUnseen(origin.x, origin.y, [])!
    expect(a.landmarkId).toBe(b.landmarkId)
    const c = landmarkNextUnseen(origin.x, origin.y, [null, 3, 'constructor', '__proto__'] as unknown as string[])!
    expect(c.landmarkId).toBe(b.landmarkId)
  })

  it('text 写明地标名与距离，站在地标上写「就在这里」，不含 NaN', () => {
    const l = LANDMARKS[0]
    const p = landmarkPos(l)
    const near = landmarkNextUnseen(p.x, p.y, [])!
    expect(near.landmarkId).toBe(l.id)
    expect(near.text).toBe(`下一处未认的地标：${l.name}，就在这里`)
    const far = landmarkNextUnseen(origin.x, origin.y, [])!
    expect(far.text).toContain(far.landmarkName)
    expect(far.text).toContain(`${far.distance} px`)
    expect(far.text).not.toMatch(/NaN|undefined/)
  })
})
