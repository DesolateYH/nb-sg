import { describe, it, expect } from 'vitest'
import { storyObjectiveVerb, storyQuestActionVerb } from '../shared/storyObjectiveVerb'

describe('主线目标动词', () => {
  it('四类目标各有一个动词', () => {
    expect(storyObjectiveVerb('kill')).toBe('击杀')
    expect(storyObjectiveVerb('collect')).toBe('收集')
    expect(storyObjectiveVerb('talk')).toBe('搭话')
    expect(storyObjectiveVerb('explore')).toBe('探访')
  })

  it('未知类型与原型链键返回空串', () => {
    expect(storyObjectiveVerb('fly')).toBe('')
    expect(storyObjectiveVerb('constructor')).toBe('')
    expect(storyObjectiveVerb(undefined)).toBe('')
  })

  it('按任务取动词：搭话任务、击杀任务、收集任务、探访任务各归其类', () => {
    expect(storyQuestActionVerb('cun-kou-feng-sheng')).toBe('搭话')
    expect(storyQuestActionVerb('zhu-lin-qing-she')).toBe('击杀')
    expect(storyQuestActionVerb('zhu-sun-xian-liang')).toBe('收集')
    expect(storyQuestActionVerb('xi-gu-nan-yuan')).toBe('探访')
    expect(storyQuestActionVerb('nope')).toBe('')
  })
})
