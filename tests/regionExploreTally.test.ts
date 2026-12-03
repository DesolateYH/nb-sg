import { describe, expect, it } from 'vitest'
import { regionExploreTally } from '../shared/world/regionExploreTally'
import { REGIONS, regionAt } from '../shared/world/regions'
import { LANDMARKS } from '../shared/world/landmarks'
import { WAYSTATIONS } from '../shared/waystation'

const allIds = WAYSTATIONS.map((w) => w.id)

describe('regionExploreTally', () => {
  it('每带一行、顺序与 REGIONS 一致', () => {
    const rows = regionExploreTally([], [])
    expect(rows.map((r) => r.id)).toEqual(REGIONS.map((r) => r.id))
  })

  it('各带驿站总数加起来等于全部驿站（没有驿站落在四带之外）', () => {
    const rows = regionExploreTally([], [])
    const sum = rows.reduce((a, r) => a + r.stations.total, 0)
    expect(sum).toBe(WAYSTATIONS.length)
    for (const w of WAYSTATIONS) expect(regionAt(w.x, w.y)).not.toBeNull()
  })

  it('地标总数按带加起来等于 LANDMARKS', () => {
    const rows = regionExploreTally([], [])
    expect(rows.reduce((a, r) => a + r.landmarks.total, 0)).toBe(LANDMARKS.length)
  })

  it('踏勘一座驿站只计入它所在的带', () => {
    const w = WAYSTATIONS[0]
    const band = regionAt(w.x, w.y)!.id
    const rows = regionExploreTally([w.id], [])
    for (const r of rows) {
      expect(r.stations.visited).toBe(r.id === band ? 1 : 0)
    }
  })

  it('整带踏勘完才标 complete；无驿站的带永远不 complete', () => {
    const rows = regionExploreTally(allIds, [])
    for (const r of rows) {
      if (r.stations.total === 0) expect(r.complete).toBe(false)
      else expect(r.complete).toBe(true)
    }
    const partial = regionExploreTally(allIds.slice(1), [])
    const band = regionAt(WAYSTATIONS[0].x, WAYSTATIONS[0].y)!.id
    expect(partial.find((r) => r.id === band)!.complete).toBe(false)
  })

  it('外部输入脏数据不抛错、不把计数算过头', () => {
    const dirty = [
      null, undefined, 7, 'nope', 'constructor', '__proto__',
      allIds[0], allIds[0], allIds[0],
    ] as unknown as string[]
    const rows = regionExploreTally(dirty, dirty as unknown as string[])
    const v = rows.reduce((a, r) => a + r.stations.visited, 0)
    expect(v).toBe(1)
    expect(rows.every((r) => r.stations.visited <= r.stations.total)).toBe(true)
    expect(rows.every((r) => r.landmarks.seen <= r.landmarks.total)).toBe(true)
  })

  it('非数组输入按空处理（全 0、全不 complete）', () => {
    for (const bad of [null, undefined, 'abc', 42, {}] as unknown[]) {
      const rows = regionExploreTally(bad as string[], bad as string[])
      expect(rows.every((r) => r.stations.visited === 0 && r.landmarks.seen === 0)).toBe(true)
      expect(rows.every((r) => !r.complete)).toBe(true)
    }
  })

  it('地标按已见 id 计入它所在的带', () => {
    const lm = LANDMARKS[0]
    const rows = regionExploreTally([], [lm.id])
    for (const r of rows) {
      expect(r.landmarks.seen).toBe(r.id === lm.band ? 1 : 0)
    }
  })

  it('text 给出「驿站 v/t · 地标 s/l」，不含 NaN', () => {
    const rows = regionExploreTally(allIds.slice(0, 1), [LANDMARKS[0].id])
    for (const r of rows) {
      expect(r.text).toBe(
        `驿站 ${r.stations.visited}/${r.stations.total} · 地标 ${r.landmarks.seen}/${r.landmarks.total}`,
      )
      expect(r.text).not.toMatch(/NaN|undefined/)
    }
  })
})
