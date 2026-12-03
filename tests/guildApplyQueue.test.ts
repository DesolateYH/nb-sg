import { describe, expect, it } from 'vitest'
import { APPLY_QUEUE_MAX, applyQueue, type Applicant } from '../shared/guildApplyQueue'

const app = (id: string, day: number): Applicant => ({ id, name: `名${id}`, day })

describe('guildApplyQueue 入会申请队列', () => {
  it('新申请排在最前，同一人再次申请则挪到最前、只留一条', () => {
    let q = applyQueue(null, app('a', 1))
    q = applyQueue(q, app('b', 2))
    expect(q.map((x) => x.id)).toEqual(['b', 'a'])
    q = applyQueue(q, app('a', 3))
    expect(q.map((x) => x.id)).toEqual(['a', 'b'])
    expect(q[0].day).toBe(3)
  })

  it('队列最多 APPLY_QUEUE_MAX 人，超出时挤掉最早的', () => {
    let q: Applicant[] = []
    for (let i = 0; i < APPLY_QUEUE_MAX + 2; i++) q = applyQueue(q, app(`p${i}`, i))
    expect(q).toHaveLength(APPLY_QUEUE_MAX)
    expect(q[0].id).toBe(`p${APPLY_QUEUE_MAX + 1}`)
    expect(q.some((x) => x.id === 'p0')).toBe(false)
  })

  it('申请人 id 为空或日序号非法时原样返回，不改队列', () => {
    const q = [app('a', 1)]
    expect(applyQueue(q, { id: '', name: 'x', day: 2 })).toEqual(q)
    expect(applyQueue(q, app('b', 1.5))).toEqual(q)
  })

  it('不修改入参队列', () => {
    const q = [app('a', 1)]
    applyQueue(q, app('b', 2))
    expect(q.map((x) => x.id)).toEqual(['a'])
  })
})
