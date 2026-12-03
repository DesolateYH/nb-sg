import { describe, expect, it } from 'vitest'
import { targetReadout } from '../client/ui/hudTargetRead'

/**
 * 面板右下角「→ 目标」那行，补上目标的剩余血量百分比。
 * 混战时想知道的是「这只还能撑几下」，光看名字不够；血条画在目标头顶，
 * 余光不一定扫得到，所以把百分比也写进这一行。
 */
describe('targetReadout', () => {
  it('有目标时名字后面跟剩余血量百分比', () => {
    expect(targetReadout('猕猴', 42, 100)).toBe('→ 猕猴 · 42%')
  })

  it('没有目标时整行为空，由调用方藏起来', () => {
    expect(targetReadout(null, 42, 100)).toBe('')
    expect(targetReadout('   ', 42, 100)).toBe('')
  })

  it('血量读数坏了只留名字，不印 NaN', () => {
    expect(targetReadout('猕猴', NaN, 100)).toBe('→ 猕猴')
    expect(targetReadout('猕猴', 42, 0)).toBe('→ 猕猴')
    expect(targetReadout('猕猴', 42, Infinity)).toBe('→ 猕猴')
  })

  it('超出上限的快照钳到 100%，与 hpPercentText 一致', () => {
    expect(targetReadout('猕猴', 150, 100)).toBe('→ 猕猴 · 100%')
    expect(targetReadout('猕猴', -3, 100)).toBe('→ 猕猴 · 0%')
  })
})
