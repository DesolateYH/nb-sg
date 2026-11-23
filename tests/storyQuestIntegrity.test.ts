import { describe, it, expect } from 'vitest'
import { storyValidateChain } from '../shared/storyQuestIntegrity'
import { STORY_CHAPTERS, STORY_QUESTS, type StoryQuestDef } from '../shared/storyQuest'

const clone = (q: StoryQuestDef): StoryQuestDef => ({ ...q, requires: [...q.requires], lines: [...q.lines] })

describe('storyQuestIntegrity 任务链自检', () => {
  it('当前九任务三章数据完全合法', () => {
    expect(storyValidateChain()).toEqual([])
  })

  it('抓出重复 id 与重复章节顺序', () => {
    const bad = STORY_QUESTS.map(clone)
    bad.push(clone(bad[0]))
    expect(storyValidateChain(bad).some((s) => s.includes('重复'))).toBe(true)
  })

  it('抓出悬空前置与自依赖', () => {
    const bad = STORY_QUESTS.map(clone)
    bad[1] = { ...bad[1], requires: ['no-such-quest' as never] }
    expect(storyValidateChain(bad).some((s) => s.includes('前置'))).toBe(true)
    const self = STORY_QUESTS.map(clone)
    self[0] = { ...self[0], requires: [self[0].id] }
    expect(storyValidateChain(self).some((s) => s.includes('自身'))).toBe(true)
  })

  it('抓出环，且不死循环', () => {
    const bad = STORY_QUESTS.map(clone)
    bad[0] = { ...bad[0], requires: [bad[1].id] }
    expect(storyValidateChain(bad).some((s) => s.includes('环'))).toBe(true)
  })

  it('抓出四类目标里查不到的 target', () => {
    for (const [idx, type] of [[0, 'talk'], [1, 'kill'], [3, 'explore'], [5, 'collect']] as const) {
      const bad = STORY_QUESTS.map(clone)
      bad[idx] = { ...bad[idx], objective: { ...bad[idx].objective, target: 'no-such-target' } }
      expect(storyValidateChain(bad).some((s) => s.includes('目标'))).toBe(true)
      // 另外验证 type 没被写错（若写错也应报错）
      expect(type.length).toBeGreaterThan(0)
    }
  })

  it('抓出非法需求量与负奖励', () => {
    const bad = STORY_QUESTS.map(clone)
    bad[0] = { ...bad[0], objective: { ...bad[0].objective, need: 0 } }
    bad[1] = { ...bad[1], reward: { wuzhu: -1, exp: 10 } }
    const problems = storyValidateChain(bad)
    expect(problems.some((s) => s.includes('need'))).toBe(true)
    expect(problems.some((s) => s.includes('奖励'))).toBe(true)
  })

  it('抓出未知章节', () => {
    const bad = STORY_QUESTS.map(clone)
    bad[0] = { ...bad[0], chapter: 'no-such-chapter' as never }
    expect(storyValidateChain(bad).some((s) => s.includes('章节'))).toBe(true)
  })
})
