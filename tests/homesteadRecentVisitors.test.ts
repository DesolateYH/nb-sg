import { describe, expect, it } from 'vitest'
import { postNote, type GuestNote } from '../shared/homestead/guestbook'
import { RECENT_VISITORS_MAX, recentVisitorNames } from '../shared/homestead/recentVisitors'

const note = (visitorId: string, name: string, day: number): GuestNote => ({
  visitorId,
  name,
  text: '来过',
  day,
})

describe('homesteadRecentVisitors 近来访客', () => {
  it('按最近留言的先后列出不重复的访客名，同一访客只列一次', () => {
    let b = postNote(null, note('p1', '阿甲', 1))
    b = postNote(b, note('p2', '阿乙', 2))
    b = postNote(b, note('p1', '阿甲', 3))
    expect(recentVisitorNames(b)).toEqual(['阿甲', '阿乙'])
  })

  it('访客名为空的跳过', () => {
    let b = postNote(null, note('p1', '', 1))
    b = postNote(b, note('p2', '阿乙', 2))
    expect(recentVisitorNames(b)).toEqual(['阿乙'])
  })

  it('最多列出 RECENT_VISITORS_MAX 人', () => {
    let b: GuestNote[] = []
    for (let i = 0; i < 5; i++) b = postNote(b, note(`p${i}`, `访${i}`, 1))
    const names = recentVisitorNames(b)
    expect(names).toHaveLength(RECENT_VISITORS_MAX)
    expect(names[0]).toBe('访4')
  })

  it('留言板为空给空数组', () => {
    expect(recentVisitorNames(null)).toEqual([])
  })
})
