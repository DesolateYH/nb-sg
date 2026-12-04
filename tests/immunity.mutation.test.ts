import { describe, it, expect } from 'vitest'
import { IMMUNE_TARGETS, isImmuneTo, filterImmuneApplies } from '../shared/immunity'
import type { StatusInstance, StatusApply } from '../shared/status'

// 变异硬化：钉住活跃免疫（mianyi）的守卫——null 项、非字符串 id、Infinity 剩余时间；
// 清单每一项都要被免疫；无免疫与有免疫两种情况下坏 apply 的过滤。
const immuneList = (remain: number): StatusInstance[] => [{ id: 'mianyi', remain, mag: 0, acc: 0, stacks: 1 }]

describe('immunity 变异硬化', () => {
  it('列表里的 null 项被跳过而不是抛错', () => {
    const withNull = [null, ...immuneList(5)] as unknown as StatusInstance[]
    expect(isImmuneTo(withNull, 'hunmi')).toBe(true)
    const onlyNull = [null] as unknown as StatusInstance[]
    expect(() => isImmuneTo(onlyNull, 'hunmi')).not.toThrow()
    expect(isImmuneTo(onlyNull, 'hunmi')).toBe(false)
  })

  it('非字符串 id 不算免疫（即使 String() 后能命中 mianyi，如数组 [\'mianyi\']）', () => {
    const bad = [{ id: ['mianyi'], remain: 5, mag: 0 }] as unknown as StatusInstance[]
    expect(isImmuneTo(bad, 'hunmi')).toBe(false)
    const applies: StatusApply[] = [{ id: 'hunmi', duration: 3 }]
    expect(filterImmuneApplies(bad, applies)).toEqual(applies)
  })

  it('剩余时间非有限的免疫不算活着', () => {
    expect(isImmuneTo(immuneList(Infinity), 'hunmi')).toBe(false)
    expect(isImmuneTo(immuneList(-Infinity), 'hunmi')).toBe(false)
    expect(isImmuneTo(immuneList(0), 'hunmi')).toBe(false)
  })

  it('免疫清单正好是五个控制类状态（逐个写死，不从清单反推）', () => {
    expect([...IMMUNE_TARGETS].sort()).toEqual(['fuzu', 'huanmeng', 'hunmi', 'jiansu', 'xuanyun'])
    expect(isImmuneTo(immuneList(3), 'huanmeng')).toBe(true)
  })

  it('非数组的免疫列表与 applies 按空处理而不是抛错', () => {
    expect(() => isImmuneTo(null as unknown as StatusInstance[], 'hunmi')).not.toThrow()
    expect(isImmuneTo(null as unknown as StatusInstance[], 'hunmi')).toBe(false)
    expect(filterImmuneApplies([], undefined)).toEqual([])
  })

  it('清单每一项在免疫活跃时都会被挡，清单之外的不挡', () => {
    for (const id of IMMUNE_TARGETS) {
      expect(isImmuneTo(immuneList(3), id), id).toBe(true)
    }
    expect(isImmuneTo(immuneList(3), 'zhongdu')).toBe(false)
  })

  it('无活跃免疫时，null 与非字符串 id 的 apply 被丢弃，好的原样保留', () => {
    const applies = [null, { id: 7 }, { id: 'hunmi', duration: 2 }] as unknown as StatusApply[]
    expect(filterImmuneApplies([], applies)).toEqual([{ id: 'hunmi', duration: 2 }])
  })

  it('有活跃免疫时，null 与非字符串 id 的 apply 同样被丢弃且不抛错', () => {
    const applies = [null, { id: 7 }, { id: 'zhongdu', duration: 2 }, { id: 'hunmi', duration: 2 }] as unknown as StatusApply[]
    let out: StatusApply[] = []
    expect(() => { out = filterImmuneApplies(immuneList(5), applies) }).not.toThrow()
    expect(out).toEqual([{ id: 'zhongdu', duration: 2 }])
  })
})
