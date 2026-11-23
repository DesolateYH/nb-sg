import { describe, it, expect } from 'vitest'
import { festivalStory, allFestivalStories, FESTIVAL_STORY_IDS } from '../shared/world/festivalStory'
import { FESTIVAL_IDS } from '../shared/festival'

describe('festivalStory — 限时活动的来历故事', () => {
  it('三种活动都有来历，id 与真实活动一致', () => {
    expect(FESTIVAL_STORY_IDS.slice().sort()).toEqual(FESTIVAL_IDS.slice().sort())
    for (const id of FESTIVAL_IDS) {
      const s = festivalStory(id)
      expect(s).not.toBeNull()
      expect(s!.origin.length).toBeGreaterThan(0)
      expect(s!.rite.length).toBeGreaterThan(0)
    }
  })

  it('来历与仪式文案互不相同', () => {
    const all = allFestivalStories()
    expect(all.length).toBe(3)
    expect(new Set(all.map((s) => s.origin)).size).toBe(3)
    expect(new Set(all.map((s) => s.rite)).size).toBe(3)
  })

  it('未知 id / 原型键返回 null', () => {
    expect(festivalStory('nope')).toBeNull()
    expect(festivalStory('toString')).toBeNull()
    expect(festivalStory(1)).toBeNull()
  })
})
