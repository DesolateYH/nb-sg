import { describe, expect, it } from 'vitest'
import type { StatusInstance } from '../shared/status'
import { forcedTargetId, hasTaunt } from '../shared/taunt'

const st = (id: string, remain = 9): StatusInstance =>
  ({ id, remain, mag: 1, acc: 0, stacks: 1 }) as unknown as StatusInstance

describe('嘲讽变异硬化（taunt）', () => {
  it('列表中只要有一个有效嘲讽就生效（some，而非 every）', () => {
    expect(hasTaunt([st('zhongdu'), st('chaofeng')])).toBe(true)
    expect(forcedTargetId('hero', [st('zhongdu'), st('chaofeng')])).toBe('hero')
  })

  it('列表里的 null 元素被跳过而不是抛错', () => {
    expect(hasTaunt([null as unknown as StatusInstance, st('chaofeng')])).toBe(true)
    expect(hasTaunt([null as unknown as StatusInstance])).toBe(false)
  })

  it('剩余时长恰为 1 仍算生效（边界是 > 0，不是 > 1）', () => {
    expect(hasTaunt([st('chaofeng', 1)])).toBe(true)
  })

  it('剩余时长为 Infinity 不算（须为有限数）', () => {
    expect(hasTaunt([st('chaofeng', Infinity)])).toBe(false)
  })

  it('未知状态 id 不抛错且不算嘲讽', () => {
    expect(hasTaunt([st('no_such_status')])).toBe(false)
  })

  it('没有有效嘲讽时不干预目标选择（返回 null）', () => {
    expect(forcedTargetId('hero', [])).toBeNull()
    expect(forcedTargetId('hero', [st('zhongdu')])).toBeNull()
    expect(forcedTargetId('hero', [st('chaofeng', 0)])).toBeNull()
  })

  it('非字符串的自身 id 一律返回 null，不造出幽灵目标', () => {
    expect(forcedTargetId(null as unknown as string, [st('chaofeng')])).toBeNull()
    expect(forcedTargetId(undefined as unknown as string, [st('chaofeng')])).toBeNull()
    expect(forcedTargetId(0 as unknown as string, [st('chaofeng')])).toBeNull()
  })
})
