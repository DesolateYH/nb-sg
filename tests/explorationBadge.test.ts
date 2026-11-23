import { describe, it, expect } from 'vitest'
import { badgesEarned, badgeProgress, ALL_BADGES } from '../shared/world/explorationBadge'

const ctx = (over: Record<string, unknown> = {}) => ({
  visitedWaystations: [] as string[] | null,
  seenLandmarks: [] as string[] | null,
  seenEggs: [] as string[] | null,
  killedElites: [] as string[] | null,
  level: 1,
  ...over,
})

describe('explorationBadge — 探索壮举徽章', () => {
  it('徽章表非空且每枚有名字与描述', () => {
    expect(ALL_BADGES.length).toBeGreaterThan(0)
    expect(ALL_BADGES.every((b) => b.name.length > 0 && b.desc.length > 0)).toBe(true)
  })

  it('首到类徽章由对应发现触发', () => {
    const first = badgesEarned(ctx())
    expect(first.map((b) => b.id)).toContain('first-step')
    const more = badgesEarned(ctx({ visitedWaystations: ['cun'], seenEggs: ['egg-moonlit'] }))
    expect(more.map((b) => b.id)).toContain('egg-hunter')
    expect(more.length).toBeGreaterThan(first.length)
  })

  it('满进度解锁全部徽章', () => {
    const all = badgesEarned(ctx({
      visitedWaystations: ['cun', 'xigu1', 'xigu2', 'xigu3', 'xigu4', 'guji1', 'guji2', 'guji3', 'guji4'],
      seenLandmarks: ['lm-wangzhu', 'lm-sundong', 'lm-tingxi', 'lm-qiantan', 'lm-duanque', 'lm-canbei', 'lm-chitie', 'lm-luanshi'],
      seenEggs: ['egg-moonlit', 'egg-mist', 'egg-rain', 'egg-dust'],
      killedElites: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'],
      level: 25,
    }))
    expect(all.length).toBe(ALL_BADGES.length)
  })

  it('进度文案含计数', () => {
    expect(badgeProgress(ctx()).text).toContain('/')
    expect(badgeProgress(ctx()).earned).toBeLessThanOrEqual(ALL_BADGES.length)
  })

  it('坏输入不抛错：null 列表与 NaN 等级', () => {
    const bad = ctx({ visitedWaystations: null, seenLandmarks: null, seenEggs: null, killedElites: null, level: NaN })
    expect(badgesEarned(bad).map((b) => b.id)).toEqual(['first-step'])
  })
})
