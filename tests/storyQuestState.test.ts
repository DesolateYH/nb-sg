import { describe, it, expect } from 'vitest'
import {
  storyQuestStatus, storyStatusOf, storyCanClaim,
  storyAdvanceClaimed, storyStatesFor,
} from '../shared/storyQuestState'
import { emptyStats } from '../shared/stats'

const input = (over: Record<string, unknown> = {}) => ({
  level: 1, stats: emptyStats(), visited: [], ...over,
})
const IDS = [
  'cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
  'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
  'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
] as const

describe('storyQuestState 状态机', () => {
  it('五态：locked / available / active / ready / done', () => {
    const q = IDS[1] // zhu-lin-qing-she，kill 5
    expect(storyQuestStatus(q, [], input())).toBe('locked')
    expect(storyQuestStatus(q, [IDS[0]], input())).toBe('available')
    expect(storyQuestStatus(q, [IDS[0]], input({ kills: { zhuyeqing: 3 } }))).toBe('active')
    expect(storyQuestStatus(q, [IDS[0]], input({ kills: { zhuyeqing: 5 } }))).toBe('ready')
    expect(storyQuestStatus(q, [IDS[0], q], input())).toBe('done')
  })

  it('done 优先于进度，locked 优先于进度', () => {
    expect(storyQuestStatus(IDS[0], [IDS[0]], input({ talked: ['huolang'] }))).toBe('done')
    expect(storyQuestStatus(IDS[1], [], input({ kills: { zhuyeqing: 99 } }))).toBe('locked')
  })

  it('菱形第三步要两支都领奖才解锁', () => {
    const claimed = [IDS[0], IDS[1], IDS[2], IDS[3], IDS[4]]
    expect(storyQuestStatus(IDS[6], claimed, input())).toBe('locked')
    expect(storyQuestStatus(IDS[6], [...claimed, IDS[5]], input())).toBe('available')
  })

  it('坏任务/坏输入返回 locked 而非抛异常', () => {
    expect(storyQuestStatus('nope', [], input())).toBe('locked')
    expect(storyQuestStatus(null as never, [], input())).toBe('locked')
    expect(storyQuestStatus(IDS[0], null as never, input())).toBe('available')
    expect(storyStatusOf('nope', [], input()).id).toBeNull()
  })

  it('只有 ready 能领奖', () => {
    expect(storyCanClaim('ready')).toBe(true)
    for (const s of ['locked', 'available', 'active', 'done'] as const) {
      expect(storyCanClaim(s)).toBe(false)
    }
    expect(storyCanClaim('nope' as never)).toBe(false)
  })

  it('领奖是纯状态迁移：ready 追加、其它不动、重复领奖不重复追加', () => {
    expect(storyAdvanceClaimed([], IDS[0], input({ talked: ['huolang'] }))).toEqual([IDS[0]])
    const before = [IDS[0], IDS[1]]
    expect(storyAdvanceClaimed(before, IDS[0], input())).toEqual(before)
    expect(storyAdvanceClaimed(before, IDS[2], input())).toEqual(before)
    expect(storyAdvanceClaimed(before, 'nope', input())).toEqual(before)
    expect(storyAdvanceClaimed(null as never, IDS[0], input({ talked: ['huolang'] }))).toEqual([IDS[0]])
  })

  it('全链状态表按任务图序给出，每条都有状态', () => {
    const rows = storyStatesFor([IDS[0]], input({ talked: ['huolang'] }))
    expect(rows.length).toBe(IDS.length)
    expect(rows[0]).toMatchObject({ id: IDS[0], status: 'done' })
    expect(rows[1]).toMatchObject({ id: IDS[1], status: 'available' })
    expect(rows[2].status).toBe('locked')
  })
})
