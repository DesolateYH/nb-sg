import { describe, expect, it } from 'vitest'
import { nextUnlockLine } from '../shared/nextUnlock'

describe('nextUnlock 下一招解锁提示', () => {
  it('列出等级之上的第一招，并写出还差几级', () => {
    expect(nextUnlockLine('jianshi', 1)).toBe('下一招：剑刃噬心（5 级解锁，还差 4 级）')
    expect(nextUnlockLine('jianshi', 5)).toBe('下一招：分光斩影（10 级解锁，还差 5 级）')
  })

  it('学完最后一招后显示已学全部招式，未知职业返回空串', () => {
    expect(nextUnlockLine('jianshi', 25)).toBe('已学全部招式')
    expect(nextUnlockLine('nope' as never, 10)).toBe('')
  })

  it('非法等级按 1 级处理，与 skillsOf 的口径一致', () => {
    expect(nextUnlockLine('jianshi', NaN)).toBe('下一招：剑刃噬心（5 级解锁，还差 4 级）')
  })
})
