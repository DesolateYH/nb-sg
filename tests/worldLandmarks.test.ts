import { describe, it, expect } from 'vitest'
import {
  LANDMARKS, landmarkOf, landmarkPos, type Landmark,
} from '../shared/world/landmarks'
import { ringAt } from '../shared/map'
import { CENTER_X, CENTER_Y, MAP_W, MAP_H } from '../shared/constants'

describe('地标表 LANDMARKS', () => {
  it('八座地标，四带各两座，id 与名字都唯一', () => {
    expect(LANDMARKS).toHaveLength(8)
    const bands = LANDMARKS.map((l) => l.band)
    for (const b of ['bamboo', 'creek', 'ruins', 'scree']) {
      expect(bands.filter((x) => x === b)).toHaveLength(2)
    }
    expect(new Set(LANDMARKS.map((l) => l.id)).size).toBe(8)
    expect(new Set(LANDMARKS.map((l) => l.name)).size).toBe(8)
  })

  it('每座都有非空的名字与描述', () => {
    for (const l of LANDMARKS) {
      expect(typeof l.name).toBe('string')
      expect(l.name.length).toBeGreaterThan(0)
      expect(typeof l.note).toBe('string')
      expect(l.note.length).toBeGreaterThan(0)
    }
  })
})

describe('landmarkOf 查表', () => {
  it('真 id 查得到，未知/原型键/非字符串返回 null', () => {
    expect(landmarkOf(LANDMARKS[0].id)?.name).toBe(LANDMARKS[0].name)
    expect(landmarkOf('nope')).toBeNull()
    expect(landmarkOf('toString')).toBeNull()
    expect(landmarkOf('')).toBeNull()
    expect(landmarkOf(7 as unknown as string)).toBeNull()
  })
})

describe('landmarkPos 由角度+带内比例算坐标', () => {
  it('每座坐标在地图内，且 ringAt 判定与自称的带一致', () => {
    for (const l of LANDMARKS) {
      const p = landmarkPos(l)
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(MAP_W)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeLessThanOrEqual(MAP_H)
      expect(ringAt(p.x, p.y), `${l.id} 自称 ${l.band}`).toBe(l.band)
    }
  })

  it('带内比例取到边界 0 与 1 时也仍落在自称的带里（评审发现的边界）', () => {
    for (const l of LANDMARKS) {
      for (const fraction of [0, 1]) {
        const p = landmarkPos({ ...l, fraction })
        expect(ringAt(p.x, p.y), `${l.id} fraction=${fraction} 应仍在 ${l.band}`).toBe(l.band)
      }
    }
  })

  it('同一座两次调用逐点相等（纯函数、确定性）', () => {
    for (const l of LANDMARKS) {
      expect(landmarkPos(l)).toEqual(landmarkPos(l))
    }
  })

  it('比例比例被夹在 0..1，非有限角度/比例回退到中心村而非 NaN', () => {
    const base = LANDMARKS[0]
    const clamped = landmarkPos({ ...base, angleDeg: 45, fraction: 5 })
    expect(Number.isFinite(clamped.x)).toBe(true)
    expect(Number.isFinite(clamped.y)).toBe(true)
    const bad = landmarkPos({ ...base, angleDeg: NaN, fraction: 0.5 })
    expect(bad).toEqual({ x: CENTER_X, y: CENTER_Y })
    expect(landmarkPos(null as unknown as Landmark)).toEqual({ x: CENTER_X, y: CENTER_Y })
  })
})
