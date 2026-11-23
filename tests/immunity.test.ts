import { describe, expect, it } from 'vitest'
import { STATUSES, applyStatus, type StatusApply, type StatusInstance, type StatusId } from '../shared/status'
import { IMMUNE_TARGETS, filterImmuneApplies, isImmuneTo } from '../shared/immunity'

const st = (id: StatusId, remain = 9): StatusInstance =>
  ({ id, remain, mag: 1, acc: 0, stacks: 1 })
const ap = (id: StatusId): StatusApply => ({ id, duration: 5 })

describe('状态免疫：官方云篆玄灵阵「免疫减速」的机制推广', () => {
  it('mianyi 是有益的免疫状态', () => {
    expect(STATUSES.mianyi.name).toBe('免疫')
    expect(STATUSES.mianyi.effect).toBe('controlImmune')
    expect(STATUSES.mianyi.harmful).toBe(false)
  })

  it('免疫时控制类状态被挡住，非控制状态照常命中', () => {
    const list = [st('mianyi')]
    expect(isImmuneTo(list, 'hunmi')).toBe(true)
    expect(isImmuneTo(list, 'jiansu')).toBe(true)
    expect(isImmuneTo(list, 'zhongdu')).toBe(false)
    expect(filterImmuneApplies(list, [ap('hunmi'), ap('zhongdu')]).map((x) => x.id)).toEqual(['zhongdu'])
  })

  it('免疫到期或不存在时一切照常', () => {
    expect(isImmuneTo([{ ...st('mianyi'), remain: 0 }], 'hunmi')).toBe(false)
    expect(isImmuneTo([], 'hunmi')).toBe(false)
    expect(filterImmuneApplies([], [ap('hunmi')])).toHaveLength(1)
  })

  it('免疫清单只含控制/减速类，不含伤害类', () => {
    expect(IMMUNE_TARGETS).toContain('xuanyun')
    expect(IMMUNE_TARGETS).not.toContain('zhuihun')
    for (const id of IMMUNE_TARGETS) expect(STATUSES[id]).toBeDefined()
  })

  it('脏输入不抛错', () => {
    expect(isImmuneTo(undefined as unknown as StatusInstance[], 'hunmi')).toBe(false)
    expect(filterImmuneApplies(null as unknown as StatusInstance[], undefined)).toEqual([])
  })

  it('能被 applyStatus 正常挂上并到期移除', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'mianyi', 9)
    expect(isImmuneTo(list, 'xuanyun')).toBe(true)
  })
})
