import { describe, it, expect } from 'vitest'
import { storyHint, storyHintWithFallback, storyChapterHint } from '../shared/storyQuestGuide'
import { emptyStats } from '../shared/stats'

const input = (over: Record<string, unknown> = {}) => ({
  level: 1, stats: emptyStats(), visited: [], ...over,
})
const Q1 = 'cun-kou-feng-sheng'
const Q2 = 'zhu-lin-qing-she'
const Q3 = 'xuan-shang-gao-shi'
const ALL = [
  Q1, Q2, Q3, 'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
  'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
]

describe('storyQuestGuide 主线引导', () => {
  it('新号第一句指向村口风声', () => {
    const hint = storyHint([], input())
    expect(hint).toContain('主线')
    expect(hint).toContain('村口风声')
    expect(hint).toContain('邴老四')
  })

  it('领了第一步之后指向下一步', () => {
    expect(storyHint([Q1], input())).toContain('竹林青蛇')
    expect(storyHint([Q1, Q2], input())).toContain('木牌告示')
  })

  it('进度中的任务给出 got/need，做满则提示回去领奖', () => {
    expect(storyHint([Q1], input({ kills: { zhuyeqing: 3 } }))).toContain('3/5')
    expect(storyHint([Q1], input({ kills: { zhuyeqing: 5 } }))).toContain('领奖')
  })

  it('全通返回空串，交给既有引导通道兜底', () => {
    expect(storyHint(ALL, input())).toBe('')
    expect(storyHintWithFallback(ALL, input(), '继续打怪攒战绩')).toBe('继续打怪攒战绩')
    expect(storyHintWithFallback(ALL, input(), 123 as never)).toBe('继续打怪攒战绩')
    expect(storyHintWithFallback([], input(), '继续打怪攒战绩')).toContain('村口风声')
  })

  it('坏输入按新号处理，不抛异常', () => {
    expect(storyHint(null as never, null as never)).toContain('村口风声')
    expect(storyHint('bad' as never, input())).toContain('村口风声')
  })

  it('章节引导只给本章第一步，未知章节返回空串', () => {
    expect(storyChapterHint('feng-sheng', [], input())).toContain('邴老四')
    expect(storyChapterHint('xi-gu', [Q1, Q2, Q3], input())).toContain('溪谷')
    expect(storyChapterHint('xi-gu', [], input())).toBe('')
    expect(storyChapterHint('nope', [], input())).toBe('')
    expect(storyChapterHint(null as never, [], input())).toBe('')
  })
})
