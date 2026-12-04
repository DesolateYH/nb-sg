import { describe, expect, it } from 'vitest'
import { storyFocusPoint, storyFocusSpots } from '../client/ui/storyFocus'
import { storyChapterRewardLines, storyTodayHeadLine } from '../client/ui/storyChapterInfo'
import { NPCS } from '../shared/npc'
import { storyAutoClaim, storyBagCounts, storyHudGuide, storyTalkedNearby } from '../shared/storyQuestHud'

/**
 * 数据流守门：主线相关的界面组装，输入必须与 GameScene.syncQuest / 悬赏页的形状一致。
 * 这里复刻 syncQuest 的那段输入装配（storyAchieve + storyChannels），再断言
 * 聚焦、引导与悬赏页章节行都拿到了真实值，而不是空串或全零。
 */

const NOW = new Date(2026, 11, 4, 10, 0).getTime()

/** 刚进房的玩家：等级 1、战绩全零、没踏勘过驿站。与 GameScene 的 storyAchieve 同形 */
const FRESH = { level: 1, stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 }, visited: [] as string[] }

function npcPos(id: string): { x: number; y: number } {
  const n = NPCS.find((v) => v.id === id)
  if (!n) throw new Error(`NPC ${id} 不存在`)
  return { x: n.x, y: n.y }
}

describe('主线聚焦：syncQuest 装配的输入能圈出真实的一步', () => {
  it('新角色第一步是找人：圈出邴老四的位置，不圈刷新点', () => {
    const channels = { items: {}, talked: [] as string[] }
    const wp = storyFocusPoint([], FRESH, channels)
    expect(wp).not.toBeNull()
    expect(wp!.name).toBe('邴老四')
    expect(wp!.radius).toBeGreaterThan(0)
    expect(storyFocusSpots([], FRESH, channels)).toBeNull()
  })

  it('在 NPC 跟前说过话 → 自动领奖 → 下一步（击杀）圈出刷新点', () => {
    const at = npcPos('huolang')
    const talked = storyTalkedNearby(at.x, at.y, [])
    expect(talked).toContain('huolang')
    const channels = { items: storyBagCounts([]), talked }
    const claimed = storyAutoClaim([], { ...FRESH, ...channels })
    expect(claimed).toContain('cun-kou-feng-sheng')
    const spots = storyFocusSpots(claimed, FRESH, channels)
    expect(spots).not.toBeNull()
    expect(spots!.targetName).toBe('竹叶青')
    expect(spots!.spots.length).toBeGreaterThan(0)
    expect(storyHudGuide(claimed, FRESH, channels)).toMatch(/^主线：竹林青蛇/)
  })

  it('背包里的采集物经 storyBagCounts 进入引导计数（3/8）', () => {
    const items = storyBagCounts([{ itemId: 'zhusun', count: 3 }, { itemId: 'nope', count: 9 }])
    expect(items).toEqual({ zhusun: 3 })
    const claimed = ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
      'xi-gu-nan-yuan', 'mi-hou-rao-ren']
    const channels = { items, talked: [] as string[] }
    expect(storyHudGuide(claimed, FRESH, channels)).toContain('（3/8）')
  })
})

describe('悬赏页：主线章节行与今日建议拿到真实的已领列表', () => {
  it('每章一行，非空，且首章与 claimed 同步增长', () => {
    const none = storyChapterRewardLines([])
    expect(none.length).toBeGreaterThan(0)
    for (const l of none) expect(l).toMatch(/已领 0\/\d+ 份奖励/)
    const one = storyChapterRewardLines(['cun-kou-feng-sheng'])
    expect(one[0]).toBe('村口风声：已领 1/3 份奖励，20 五铢 · 30 经验')
    expect(one[1]).toMatch(/已领 0\//)
  })

  it('今日建议在有可接主线时非空，并跳过已领的那条', () => {
    const fresh = storyTodayHeadLine([], NOW)
    expect(fresh.startsWith('今日建议：')).toBe(true)
    const after = storyTodayHeadLine(['cun-kou-feng-sheng'], NOW)
    expect(after.startsWith('今日建议：')).toBe(true)
    expect(after).not.toBe(fresh)
    expect(after).not.toContain('村口风声')
  })
})
