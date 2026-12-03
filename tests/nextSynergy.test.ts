import { describe, expect, it } from 'vitest'
import { nextSynergyLine } from '../shared/nextSynergy'

describe('nextSynergy 下一条协同的解锁等级', () => {
  it('取两招都学会所需的最低等级，写出该等级', () => {
    expect(nextSynergyLine('youxia', 44)).toBe('45 级可解锁一条招式协同')
    expect(nextSynergyLine('youxia', 45)).toBe('60 级可解锁一条招式协同')
  })

  it('后学的招式也可能是前招：万箭穿心(90) 挂缚足，星火长羽(80) 吃缚足，故 80 级后还差到 90 级', () => {
    expect(nextSynergyLine('youxia', 80)).toBe('90 级可解锁一条招式协同')
  })

  it('没有更多协同时给出一句说明，未知职业返回空串', () => {
    expect(nextSynergyLine('youxia', 90)).toBe('暂无更多招式协同')
    expect(nextSynergyLine('nope' as never, 10)).toBe('')
  })
})
