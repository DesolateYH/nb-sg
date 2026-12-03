import { describe, expect, it } from 'vitest'
import { HOMESTEAD_MAX_BUILDING_LEVEL } from '../shared/homestead/catalog'
import { homesteadChores } from '../shared/homestead/chores'
import type { HomesteadLayout } from '../shared/homestead/types'

const one = (id: 'liangtian' | 'zhuzhai', level: number): HomesteadLayout => ({
  buildings: [{ id, gx: 0, gy: 0, level }],
  expansions: 0,
})

const byId = (list: { id: string; pending: boolean }[], id: string) => list.find((c) => c.id === id)!

describe('homesteadChores 家园待办清单', () => {
  it('空家园两项都不待办，并给出「还没有」的说明', () => {
    const list = homesteadChores({ buildings: [], expansions: 0 }, 9)
    expect(byId(list, 'upgrade').pending).toBe(false)
    expect(byId(list, 'collect').pending).toBe(false)
    expect(byId(list, 'collect').text).toBe('还没有产出建筑')
  })

  it('有可升级的建筑时升级待办为真', () => {
    const list = homesteadChores(one('liangtian', 1), 9)
    expect(byId(list, 'upgrade').pending).toBe(true)
    expect(byId(list, 'upgrade').text).toBe('有建筑可以升级')
  })

  it('有产出建筑时收取待办为真', () => {
    expect(byId(homesteadChores(one('liangtian', 1), 9), 'collect').pending).toBe(true)
  })

  it('建筑已到最高级时升级待办为假', () => {
    const list = homesteadChores(one('liangtian', HOMESTEAD_MAX_BUILDING_LEVEL), 9)
    expect(byId(list, 'upgrade').pending).toBe(false)
  })

  it('坏的 layout 或坏的家园等级都不抛错，两项均不待办', () => {
    for (const bad of [null, undefined, { buildings: null, expansions: 0 }] as const) {
      const list = homesteadChores(bad as unknown as HomesteadLayout, 9)
      expect(list.every((c) => c.pending === false)).toBe(true)
    }
    const list = homesteadChores(one('liangtian', 1), Number.NaN)
    expect(byId(list, 'upgrade').pending).toBe(false)
  })
})
