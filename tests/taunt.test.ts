import { describe, expect, it } from 'vitest'
import { STATUSES, applyStatus, type StatusInstance } from '../shared/status'
import { forcedTargetId, hasTaunt } from '../shared/taunt'

const st = (id: StatusInstance['id'], remain = 9): StatusInstance =>
  ({ id, remain, mag: 1, acc: 0, stacks: 1 })

describe('嘲讽：强制敌人锁定自己（demo 自创）', () => {
  it('chaofeng 是有益的嘲讽状态', () => {
    expect(STATUSES.chaofeng.name).toBe('嘲讽')
    expect(STATUSES.chaofeng.effect).toBe('taunt')
    expect(STATUSES.chaofeng.harmful).toBe(false)
  })

  it('带嘲讽时强制目标为自己，否则不干预', () => {
    expect(hasTaunt([st('chaofeng')])).toBe(true)
    expect(forcedTargetId('hero', [st('chaofeng')])).toBe('hero')
    expect(forcedTargetId('hero', [])).toBeNull()
    expect(forcedTargetId('hero', [st('zhongdu')])).toBeNull()
  })

  it('到期的嘲讽不算', () => {
    expect(hasTaunt([{ ...st('chaofeng'), remain: 0 }])).toBe(false)
  })

  it('脏输入不抛错', () => {
    expect(hasTaunt(undefined as unknown as StatusInstance[])).toBe(false)
    expect(forcedTargetId('', [st('chaofeng')])).toBeNull()
  })

  it('applyStatus 挂上后立刻生效', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'chaofeng', 6)
    expect(forcedTargetId('hero', list)).toBe('hero')
  })
})
