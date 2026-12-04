import { describe, expect, it } from 'vitest'
import { moveKindLabelOf, moveRoleOf } from '../shared/moveProfile'

// 带 kind 属性的函数：typeof 不是 'object'，守卫必须把它挡在外面。
const fnWithKind = (kind: string) => Object.assign(() => undefined, { kind })

describe('moveProfile 变异硬化：非对象 spec 守卫', () => {
  it('null spec 返回空串，不抛 TypeError', () => {
    expect(moveKindLabelOf(null as never)).toBe('')
    expect(moveRoleOf(null as never)).toBe('伤害')
  })

  it('非对象（函数）即使带合法 kind 也视为非法 spec', () => {
    expect(moveKindLabelOf(fnWithKind('targeted') as never)).toBe('')
    expect(moveRoleOf(fnWithKind('ally_heal') as never)).toBe('伤害')
  })
})
