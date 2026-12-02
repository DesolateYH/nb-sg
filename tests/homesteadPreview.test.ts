import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  HOMESTEAD_PREVIEW_AT, HOMESTEAD_PREVIEW_CELL_PX, HOMESTEAD_PREVIEW_LABEL,
  homesteadPreviewAnchor, homesteadPreviewLayout, homesteadPreviewSize,
} from '../client/ui/homesteadPreview'
import { BAJUN_EAST, blocked } from '../shared/map'

describe('家园地基预览', () => {
  it('演示布局能摆出五栋建筑', () => {
    const l = homesteadPreviewLayout()
    expect(l.buildings).toHaveLength(5)
    expect(l.buildings.map((b) => b.id)).toContain('zhuzhai')
    // 摆放经过 canPlace 校验，彼此不重叠
    const seen = new Set<string>()
    for (const b of l.buildings) {
      const key = `${b.gx},${b.gy}`
      expect(seen.has(key)).toBe(false)
      seen.add(key)
      expect(Number.isSafeInteger(b.gx)).toBe(true)
      expect(Number.isSafeInteger(b.gy)).toBe(true)
    }
  })

  it('外接框为正、锚点把布局摆在给定点中心', () => {
    const l = homesteadPreviewLayout()
    const size = homesteadPreviewSize(l)
    expect(size.w).toBeGreaterThan(0)
    expect(size.h).toBeGreaterThan(0)
    expect(size.w).toBeLessThanOrEqual(12 * HOMESTEAD_PREVIEW_CELL_PX)
    const at = homesteadPreviewAnchor(l, HOMESTEAD_PREVIEW_AT.x, HOMESTEAD_PREVIEW_AT.y)
    expect(at.x + size.w / 2).toBeCloseTo(HOMESTEAD_PREVIEW_AT.x, 6)
    expect(at.y + size.h / 2).toBeCloseTo(HOMESTEAD_PREVIEW_AT.y, 6)
    expect(HOMESTEAD_PREVIEW_LABEL).toContain('家园')
  })

  it('预览点周围没有障碍物', () => {
    const l = homesteadPreviewLayout()
    const at = homesteadPreviewAnchor(l, HOMESTEAD_PREVIEW_AT.x, HOMESTEAD_PREVIEW_AT.y)
    const size = homesteadPreviewSize(l)
    for (let x = at.x; x <= at.x + size.w; x += 16) {
      for (let y = at.y; y <= at.y + size.h; y += 16) {
        expect(blocked(BAJUN_EAST, x, y, 6)).toBe(false)
      }
    }
  })

  it('GameScene 真的调用了 drawHomestead', () => {
    const src = readFileSync(new URL('../client/scenes/GameScene.ts', import.meta.url), 'utf8')
    expect(src).toContain("import { drawHomestead } from '../render/homestead'")
    expect(src).toContain('drawHomestead(')
    expect(src).toContain('homesteadPreviewLayout()')
  })
})
