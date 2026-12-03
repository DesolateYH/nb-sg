import { describe, expect, it } from 'vitest'
import { craftBlockReason, type CraftGate } from '../client/ui/craftReason'

/** 打造按钮禁用原因：站位、等级、工钱、材料依次判，空串 = 可以打造。 */
const ok: CraftGate = {
  nearSmith: true, level: 5, needLevel: 5, wuzhu: 10, needWuzhu: 10, lack: [],
}

describe('craftBlockReason', () => {
  it('站在炉前、等级够、工钱和材料都够时返回空串', () => {
    expect(craftBlockReason(ok)).toBe('')
  })

  it('不在铁匠炉前时先说站位，哪怕别的条件也不够', () => {
    expect(craftBlockReason({ ...ok, nearSmith: false, level: 1, lack: ['木料'] }))
      .toBe('要站在铁匠炉前才能打造')
  })

  it('等级不够点名需要的等级', () => {
    expect(craftBlockReason({ ...ok, level: 4 })).toBe('需要 5 级（你 4 级）')
  })

  it('工钱不够点名要多少、你有多少', () => {
    expect(craftBlockReason({ ...ok, wuzhu: 9 })).toBe('工钱不够（要 10，你有 9）')
  })

  it('材料不够列出缺的名字，按给定顺序用顿号连接', () => {
    expect(craftBlockReason({ ...ok, lack: ['赤铁矿', '木料'] }))
      .toBe('材料不够：缺 赤铁矿、木料')
  })

  it('读数不对时给统一原因，不产出 NaN 文案', () => {
    expect(craftBlockReason({ ...ok, level: NaN })).toBe('打造读数不对，先别做')
    expect(craftBlockReason({ ...ok, needWuzhu: Infinity })).toBe('打造读数不对，先别做')
  })
})
