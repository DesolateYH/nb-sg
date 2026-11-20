import { describe, it, expect } from 'vitest'
import {
  STORY_CHAPTERS, STORY_QUESTS,
  isStoryQuestId, isStoryChapterId, storyQuestOf, storyChapterOf,
} from '../shared/storyQuest'

describe('storyQuest 数据层', () => {
  it('全部任务与章节 id 唯一', () => {
    const qids = STORY_QUESTS.map((q) => q.id)
    const cids = STORY_CHAPTERS.map((c) => c.id)
    expect(new Set(qids).size).toBe(qids.length)
    expect(new Set(cids).size).toBe(cids.length)
    expect(STORY_QUESTS.length).toBeGreaterThanOrEqual(9)
    expect(STORY_CHAPTERS.length).toBeGreaterThanOrEqual(3)
  })

  it('每个任务的章节引用与前置引用都指向真东西', () => {
    const qids = new Set(STORY_QUESTS.map((q) => q.id))
    const cids = new Set(STORY_CHAPTERS.map((c) => c.id))
    for (const q of STORY_QUESTS) {
      expect(cids.has(q.chapter)).toBe(true)
      for (const req of q.requires) expect(qids.has(req)).toBe(true)
      // 不能自己依赖自己
      expect(q.requires.includes(q.id)).toBe(false)
    }
  })

  it('四类目标都出现在任务链中，且需求量与奖励是正整数/有限数', () => {
    const types = new Set(STORY_QUESTS.map((q) => q.objective.type))
    expect([...types].sort()).toEqual(['collect', 'explore', 'kill', 'talk'])
    for (const q of STORY_QUESTS) {
      expect(Number.isInteger(q.objective.need) && q.objective.need > 0).toBe(true)
      expect(Number.isFinite(q.reward.wuzhu) && q.reward.wuzhu >= 0).toBe(true)
      expect(Number.isFinite(q.reward.exp) && q.reward.exp >= 0).toBe(true)
      expect(q.objective.target.length).toBeGreaterThan(0)
      expect(q.lines.length).toBeGreaterThan(0)
      expect(q.hint.length).toBeGreaterThan(0)
    }
  })

  it('查表只认自有属性，原型键与非字符串都查不到', () => {
    expect(storyQuestOf('cun-kou-feng-sheng' as never)?.title).toBeTruthy()
    expect(storyQuestOf('toString' as never)).toBeNull()
    expect(storyQuestOf(null as never)).toBeNull()
    expect(storyQuestOf(['cun-kou-feng-sheng'] as never)).toBeNull()
    expect(storyChapterOf('__proto__' as never)).toBeNull()
    expect(storyChapterOf('feng-sheng' as never)?.name).toBeTruthy()
    expect(isStoryQuestId('cun-kou-feng-sheng')).toBe(true)
    expect(isStoryQuestId('toString')).toBe(false)
    expect(isStoryQuestId(1 as never)).toBe(false)
    expect(isStoryChapterId('xi-gu')).toBe(true)
    expect(isStoryChapterId('constructor')).toBe(false)
  })
})
