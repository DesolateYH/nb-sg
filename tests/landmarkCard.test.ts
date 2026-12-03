import { describe, expect, it } from 'vitest'
import { landmarkCard } from '../shared/world/landmarkCard'
import { landmarkAccess } from '../shared/world/landmarkAccess'
import { landmarkNearby } from '../shared/world/landmarkNearby'
import { LANDMARKS } from '../shared/world/landmarks'
import { REGIONS } from '../shared/world/regions'
import { WAYSTATIONS } from '../shared/waystation'

describe('landmarkCard', () => {
  it('未知 / 非字符串 id 返回 null（含原型链键）', () => {
    for (const bad of [undefined, null, 9, 'nope', 'constructor', '__proto__']) {
      expect(landmarkCard(bad, [])).toBeNull()
    }
  })

  it('每处地标的带名、说明、通达与周边都与各自模块一致', () => {
    for (const l of LANDMARKS) {
      const c = landmarkCard(l.id, [])!
      expect(c.landmarkId).toBe(l.id)
      expect(c.name).toBe(l.name)
      expect(c.bandName).toBe(REGIONS.find((r) => r.id === l.band)!.name)
      expect(c.note).toBe(l.note)
      expect(c.access).toBe(landmarkAccess(l.id, [])!.text)
      expect(c.nearby).toBe(landmarkNearby(l.id)!.summary)
    }
  })

  it('seen 只在地标确实被认过时为 true，并影响 status 文案', () => {
    const l = LANDMARKS[2]
    expect(landmarkCard(l.id, [])!.status).toBe('尚未认得')
    const got = landmarkCard(l.id, [l.id, null, 'constructor'] as unknown as string[])!
    expect(got.seen).toBe(true)
    expect(got.status).toBe('已认得')
    // 只认了别处，本处仍未认
    expect(landmarkCard(l.id, [LANDMARKS[0].id])!.seen).toBe(l.id === LANDMARKS[0].id)
    expect(landmarkCard(l.id, 'abc' as unknown as string[])!.seen).toBe(false)
  })

  it('lines 固定 4 行：标题、说明、通达、周边；不含 NaN / undefined', () => {
    for (const l of LANDMARKS) {
      const c = landmarkCard(l.id, [])!
      expect(c.lines).toHaveLength(4)
      expect(c.lines[0]).toBe(`${l.name}（${c.bandName}）`)
      expect(c.lines.join('\n')).not.toMatch(/NaN|undefined/)
    }
  })

  it('通达的最近驿站必须真实存在于驿站表', () => {
    for (const l of LANDMARKS) {
      const c = landmarkCard(l.id, [])!
      expect(WAYSTATIONS.some((w) => w.id === c.stationId)).toBe(true)
    }
  })
})
