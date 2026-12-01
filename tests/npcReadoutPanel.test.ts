import { describe, it, expect } from 'vitest'
import {
  READOUT_CYCLE_MS, readoutTotal, readoutKeys, readoutFor,
  readoutAt, readoutCycleIndex, readoutLine,
} from '../client/ui/npcReadoutPanel'
import {
  NPC_READOUTS, readoutByKey,
} from '../shared/social/npcReadoutCatalog'

describe('NPC 读数总目录', () => {
  it('覆盖全部 3000 个读数模块，key 唯一且格式固定', () => {
    expect(readoutTotal()).toBe(3000)
    expect(NPC_READOUTS).toHaveLength(3000)
    const keys = readoutKeys()
    expect(new Set(keys).size).toBe(3000)
    for (const k of keys) expect(k).toMatch(/^r8d\d{4}$/)
    expect(keys[0]).toBe('r8d0001')
    expect(keys[2999]).toBe('r8d3000')
  })

  it('每一条读数都能从三个 NPC 身上现算出文案与等级', () => {
    for (const row of NPC_READOUTS) {
      expect(typeof row.cn).toBe('string')
      expect(row.ids().sort()).toEqual(['huolang', 'tiejiang', 'xuanshangpai'])
      for (const id of ['huolang', 'tiejiang', 'xuanshangpai']) {
        const v = row.of(id)
        expect(v).not.toBeNull()
        expect(v!.text.length).toBeGreaterThan(0)
        expect(Number.isFinite(v!.level)).toBe(true)
        expect(row.line(id)).toBe(v!.text)
        expect(row.level(id)).toBe(v!.level)
        expect(typeof row.is(id)).toBe('boolean')
      }
      expect(row.of('toString')).toBeNull()
    }
  })

  it('按 key 精确查表，未知与原型链键给 null', () => {
    expect(readoutByKey('r8d0001')?.cn).toBe('聪慧度')
    for (const bad of ['nope', 'R8D0001', 'toString', 42, null, undefined]) {
      expect(readoutByKey(bad)).toBeNull()
      expect(readoutFor('huolang', bad as string)).toBeNull()
    }
  })

  it('按索引取读数，越界与非整数给 null', () => {
    expect(readoutAt('huolang', 0)?.key).toBe('r8d0001')
    expect(readoutAt('huolang', 2999)?.key).toBe('r8d3000')
    for (const bad of [-1, 3000, 1.5, NaN, Infinity]) {
      expect(readoutAt('huolang', bad)).toBeNull()
    }
    expect(readoutAt('nope', 0)).toBeNull()
  })
})

describe('NPC 名字牌读数轮换', () => {
  it('坏时间退化到 0，整周期回绕', () => {
    expect(readoutCycleIndex(NaN)).toBe(0)
    expect(readoutCycleIndex(-1)).toBe(0)
    expect(readoutCycleIndex(0)).toBe(0)
    expect(readoutCycleIndex(READOUT_CYCLE_MS)).toBe(1)
    expect(readoutCycleIndex(READOUT_CYCLE_MS * 2999)).toBe(2999)
    expect(readoutCycleIndex(READOUT_CYCLE_MS * 3000)).toBe(0)
  })

  it('文案带读数名与内容，未知 NPC 永远空串', () => {
    const line = readoutLine('huolang', 0)
    expect(line).toContain('聪慧度')
    expect(line).toContain('他向来聪慧')
    expect(readoutLine('nope', 0)).toBe('')
    expect(readoutLine(null, READOUT_CYCLE_MS)).toBe('')
    expect(readoutLine('toString', NaN)).toBe('')
  })
})
