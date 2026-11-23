import { describe, it, expect } from 'vitest'
import {
  storyChapterRows, storyQuestRows, storyDialogueOf,
  storyObjectiveTargetName, storyQuestSummary,
} from '../shared/storyQuestView'
import { emptyStats } from '../shared/stats'

const input = (over: Record<string, unknown> = {}) => ({
  level: 1, stats: emptyStats(), visited: [], ...over,
})
const IDS = [
  'cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
  'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
  'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
]

describe('storyQuestView 任务视图', () => {
  it('章节列表按 order 排，含完成数/总数与章节状态', () => {
    const rows = storyChapterRows([], input())
    expect(rows.length).toBe(3)
    expect(rows.map((r) => r.chapter.id)).toEqual(['feng-sheng', 'xi-gu', 'gu-ji'])
    expect(rows[0]).toMatchObject({ done: 0, total: 3, status: 'active' })
    expect(rows[1].status).toBe('locked')
    const done = storyChapterRows(IDS.slice(0, 3), input())
    expect(done[0]).toMatchObject({ done: 3, status: 'done' })
    expect(done[1].status).toBe('active')
  })

  it('任务行只含本章任务，带状态与进度文本', () => {
    const rows = storyQuestRows('feng-sheng', [], input())
    expect(rows.map((r) => r.id)).toEqual(IDS.slice(0, 3))
    expect(rows[0]).toMatchObject({ status: 'available', progressText: '0/1' })
    expect(rows[1].status).toBe('locked')
    expect(storyQuestRows('xi-gu', [IDS[0], IDS[1], IDS[2]], input())[0].status)
      .toBe('available')
    expect(storyQuestRows('nope', [], input())).toEqual([])
    expect(storyQuestRows(null as never, [], input())).toEqual([])
  })

  it('剧情文本是副本，未知任务返回空数组', () => {
    const lines = storyDialogueOf(IDS[0])
    expect(lines.length).toBeGreaterThan(0)
    lines.push('篡改')
    expect(storyDialogueOf(IDS[0])).not.toContain('篡改')
    expect(storyDialogueOf('nope')).toEqual([])
    expect(storyDialogueOf(null as never)).toEqual([])
  })

  it('目标名查得四类既有 id，未知返回空串', () => {
    expect(storyObjectiveTargetName(IDS[0])).toBe('邴老四')
    expect(storyObjectiveTargetName(IDS[1])).toBe('竹叶青')
    expect(storyObjectiveTargetName(IDS[4])).toBe('小猕猴')
    expect(storyObjectiveTargetName(IDS[5])).toContain('竹笋')
    expect(storyObjectiveTargetName(IDS[3])).toBe('溪谷西北驿')
    expect(storyObjectiveTargetName(IDS[2])).toBe('悬赏木牌')
    expect(storyObjectiveTargetName('nope')).toBe('')
    expect(storyObjectiveTargetName(null as never)).toBe('')
  })

  it('任务摘要含标题/目标名/奖励，坏 id 返回空串', () => {
    const text = storyQuestSummary(IDS[1])
    expect(text).toContain('竹林青蛇')
    expect(text).toContain('竹叶青')
    expect(text).toContain('五铢')
    expect(storyQuestSummary('nope')).toBe('')
  })
})
