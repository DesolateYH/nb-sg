import { describe, it, expect } from 'vitest'
import { describeSpec } from '../client/ui/skillInfo'
import { STATUSES } from '../shared/status'

describe('技能说明里的叠层触发', () => {
  it('幻梦的说明写清叠满 3 层会眩晕 2 秒', () => {
    const list = describeSpec({
      kind: 'targeted', range: 100, dmgMul: 1, dmgType: 'magic',
      applies: [{ id: 'huanmeng', duration: 9, mag: 0.8 }],
    }).extra.join(' | ')
    expect(list).toContain('幻梦')
    expect(list).toContain('3 层')
    expect(list).toContain('眩晕')
    expect(list).toContain('2 秒')
  })

  it('没有触发配置的状态说明不变', () => {
    const list = describeSpec({
      kind: 'targeted', range: 100, dmgMul: 1, dmgType: 'phys',
      applies: [{ id: 'zhongdu', duration: 9, mag: 5 }],
    }).extra.join(' | ')
    expect(list).toContain('中毒')
    expect(list).not.toContain('眩晕')
  })

  it('触发目标名从状态目录现算，不写死', () => {
    expect(STATUSES.huanmeng.trigger).toEqual({ id: 'xuanyun', duration: 2 })
    expect(STATUSES.xuanyun.name).toBe('眩晕')
  })
})
