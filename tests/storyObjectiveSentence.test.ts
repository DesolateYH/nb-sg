import { describe, it, expect } from 'vitest'
import { storyObjectiveSentence } from '../shared/storyObjectiveSentence'

describe('storyObjectiveSentence 目标短句', () => {
  it('击杀与收集带数量：动词 + 目标名 + ×需求数', () => {
    expect(storyObjectiveSentence('zhu-lin-qing-she')).toBe('击杀 竹叶青 ×5')
    expect(storyObjectiveSentence('zhu-sun-xian-liang')).toBe('收集 竹笋 ×8')
  })

  it('搭话与探访只有一次，不写数量', () => {
    expect(storyObjectiveSentence('cun-kou-feng-sheng')).toBe('搭话 邴老四')
  })

  it('未知任务为空串', () => {
    expect(storyObjectiveSentence('nope')).toBe('')
  })
})
