import { describe, it, expect } from 'vitest'
import { mapAnnotation, mapAnnotations } from '../shared/world/mapAnnotation'
import { LANDMARKS } from '../shared/world/landmarks'

describe('mapAnnotation — 世界地图上的可读批注', () => {
  it('八处地标都有坐标与批注', () => {
    const rows = mapAnnotations([])
    expect(rows.length).toBe(LANDMARKS.length)
    for (const r of rows) {
      expect(Number.isFinite(r.x) && Number.isFinite(r.y)).toBe(true)
      expect(r.text.length).toBeGreaterThan(0)
      expect(r.name.length).toBeGreaterThan(0)
    }
  })

  it('未踏勘时给风闻、踏勘后给传说全文', () => {
    const id = LANDMARKS[0].id
    const hidden = mapAnnotation(id, [])!
    const shown = mapAnnotation(id, [id])!
    expect(hidden.revealed).toBe(false)
    expect(shown.revealed).toBe(true)
    expect(hidden.text).not.toBe(shown.text)
  })

  it('未知 id / 原型键返回 null', () => {
    expect(mapAnnotation('nope', [])).toBeNull()
    expect(mapAnnotation('toString', [])).toBeNull()
    expect(mapAnnotation(1, [])).toBeNull()
  })

  it('非数组踏勘列表不抛错，全按未踏勘', () => {
    expect(mapAnnotations(null as never).every((r) => !r.revealed)).toBe(true)
  })
})
