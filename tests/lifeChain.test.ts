import { describe, it, expect } from 'vitest'
import { chainFrom, chainOf, chainDepth, chainText, allChains, isInChain } from '../shared/lifeChain'
import type { ItemId } from '../shared/types'

const RAW = ['zhusun', 'lugen', 'canyu', 'chitiekuang'] as ItemId[]

describe('采集→加工→成品链', () => {
  it('四种原料各走两步到唯一成品', () => {
    const expected: Record<string, { steps: string[]; outputs: string[]; depth: number }> = {
      zhusun: { steps: ['p_zhusi', 'p_huichunsan'], outputs: ['huichunsan'], depth: 2 },
      lugen: { steps: ['p_lugao', 'p_huichunsan'], outputs: ['huichunsan'], depth: 2 },
      canyu: { steps: ['p_yufen', 'p_yufu'], outputs: ['yufu'], depth: 2 },
      chitiekuang: { steps: ['p_tieding', 'p_yufu'], outputs: ['yufu'], depth: 2 },
    }
    for (const raw of RAW) {
      const c = chainOf(raw)
      expect(c.from, raw).toBe(raw)
      expect(c.steps.map((r) => r.id), raw).toEqual(expected[raw]!.steps)
      expect(c.outputs, raw).toEqual(expected[raw]!.outputs)
      expect(c.depth, raw).toBe(expected[raw]!.depth)
    }
  })

  it('链文案从原料顺读到成品，不倒序', () => {
    expect(chainText('zhusun')).toBe('竹笋 → 竹丝 → 回春散')
    expect(chainText('lugen')).toBe('芦根 → 芦膏 → 回春散')
    expect(chainText('canyu')).toBe('残玉 → 玉粉 → 玉符')
    expect(chainText('chitiekuang')).toBe('赤铁矿 → 铁锭 → 玉符')
  })

  it('从半成品起走剩下的半条链', () => {
    const c = chainFrom('zhusi' as ItemId)
    expect(c.steps.map((r) => r.id)).toEqual(['p_huichunsan'])
    expect(c.outputs).toEqual(['huichunsan'])
    expect(c.depth).toBe(1)
    expect(chainText('zhusi' as ItemId)).toBe('') // chainText 只对原料成句
  })

  it('非原料、原型链键、非字符串都给空链', () => {
    for (const bad of ['wuzhu', 'jinchuangyao', 'toString', '__proto__', '', null, 42] as any[]) {
      const c = chainOf(bad)
      expect(c.steps).toEqual([])
      expect(c.outputs).toEqual([])
      expect(c.depth).toBe(0)
      expect(chainDepth(bad)).toBe(0)
      expect(chainText(bad)).toBe('')
    }
  })

  it('allChains 稳定给出四条链；isInChain 认得链上每一环', () => {
    expect(allChains().map((c) => c.from)).toEqual(RAW)
    expect(allChains()).toEqual(allChains())
    for (const id of [...RAW, 'zhusi', 'lugao', 'yufen', 'tieding', 'huichunsan', 'yufu'] as ItemId[]) {
      expect(isInChain(id), id).toBe(true)
    }
    for (const id of ['wuzhu', 'jinchuangyao', 'dongwupi'] as ItemId[]) {
      expect(isInChain(id)).toBe(false)
    }
    for (const bad of ['toString', null, 42] as any[]) expect(isInChain(bad)).toBe(false)
  })

  it('结果确定：同一原料反复查完全一致，步骤按等级升序', () => {
    for (const raw of RAW) {
      expect(chainOf(raw)).toEqual(chainOf(raw))
      const levels = chainOf(raw).steps.map((r) => r.level)
      expect(levels).toEqual([...levels].sort((a, b) => a - b))
    }
  })
})
