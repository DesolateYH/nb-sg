import { describe, expect, it } from 'vitest'
import { guidePriority, type Candidate } from '../client/ui/guidePriority'

describe('guidePriority — 引导优先级裁决', () => {
  it('只挑最高优先级那一条，跳过已跳过的', () => {
    const c: Candidate[] = [
      { id: 'move', step: 1, done: false },
      { id: 'attack', step: 2, done: false },
      { id: 'bag', step: 3, done: false },
    ]
    expect(guidePriority(c)).toBe('move')
  })

  it('已完成的不再提示', () => {
    const c: Candidate[] = [
      { id: 'move', step: 1, done: true },
      { id: 'attack', step: 2, done: false },
    ]
    expect(guidePriority(c)).toBe('attack')
  })

  it('全部完成 / 空列表返回 null', () => {
    expect(guidePriority([{ id: 'move', step: 1, done: true }])).toBeNull()
    expect(guidePriority([])).toBeNull()
  })

  it('step 相同按传入顺序取先到的', () => {
    const c: Candidate[] = [
      { id: 'a', step: 1, done: false },
      { id: 'b', step: 1, done: false },
    ]
    expect(guidePriority(c)).toBe('a')
  })

  it('id 缺失 / 非字符串的坏条目跳过，不违反 string|null 契约', () => {
    // step 合法但 id 是坏的：不能选中它返回 undefined / 数字
    expect(guidePriority([{ step: 0, done: false } as unknown as Candidate])).toBeNull()
    expect(guidePriority([{ id: 5, step: 0, done: false } as unknown as Candidate])).toBeNull()
    // 坏条目跳过后，后面合法的仍能被选中
    expect(guidePriority([
      { id: 5, step: 0, done: false } as unknown as Candidate,
      { id: 'move', step: 1, done: false },
    ])).toBe('move')
  })
})
