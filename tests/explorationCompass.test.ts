import { describe, it, expect } from 'vitest'
import { nearestUnvisitedWaystation } from '../shared/waystation'
import { bearingFromVillage } from '../shared/domain/targetSpots'
import { explorationCompass } from '../shared/explorationCompass'

describe('探索罗盘', () => {
  it('给出最近未踏勘驿站的方位与名字，从既有派生现算', () => {
    const px = 4800, py = 4800
    const visited = ['cun']
    const near = nearestUnvisitedWaystation(px, py, visited)!
    const bearing = bearingFromVillage(near.x, near.y)
    const hint = explorationCompass(px, py, visited)
    expect(hint).toContain(near.name)
    expect(hint).toContain(bearing.dir)
  })

  it('全部踏勘过时给出「已走遍」提示，不抛', () => {
    const all = ['cun', 'xigu1', 'xigu2', 'xigu3', 'xigu4', 'guji1', 'guji2', 'guji3', 'guji4']
    expect(explorationCompass(4800, 4800, all)).toContain('走遍')
  })

  it('非有限坐标 / 坏 visited 退化到中心方位，不漏 NaN', () => {
    for (const bad of [NaN, Infinity, -Infinity] as const) {
      const hint = explorationCompass(bad, 4800, ['cun'])
      expect(hint.length).toBeGreaterThan(0)
      expect(hint).not.toMatch(/NaN|undefined/)
    }
    for (const bad of [null, undefined, 42, 'cun'] as any[]) {
      expect(explorationCompass(4800, 4800, bad).length).toBeGreaterThan(0)
    }
  })
})
