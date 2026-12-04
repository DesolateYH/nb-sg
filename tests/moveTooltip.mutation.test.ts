import { describe, expect, it } from 'vitest'
import { moveTooltipOf } from '../shared/moveTooltip'

const base = { name: '斩', level: 3, cd: 2, castTime: 0 }

describe('moveTooltip 变异硬化：射程/半径分支与非法招式守卫', () => {
  it('只有 maxRange 的原型也要显示射程', () => {
    const tip = moveTooltipOf({ ...base, spec: { kind: 'targeted', maxRange: 8 } } as never)
    expect(tip).toContain('射程 8')
  })

  it('半径只对 self_aoe 原型显示，其它原型不混入半径', () => {
    const aoe = moveTooltipOf({ ...base, spec: { kind: 'self_aoe', radius: 3 } } as never)
    expect(aoe).toContain('半径 3')
    const single = moveTooltipOf({ ...base, spec: { kind: 'targeted', radius: 3 } } as never)
    expect(single).not.toContain('半径')
  })

  it('null 招式与缺 spec 的招式返回空串，不抛错', () => {
    expect(moveTooltipOf(null as never)).toBe('')
    expect(moveTooltipOf({ ...base } as never)).toBe('')
  })
})
