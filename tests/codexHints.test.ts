import { describe, it, expect } from 'vitest'
import { emptyStats } from '../shared/stats'
import { emptyEquipped } from '../shared/equip'
import { CODEX_ENTRIES } from '../shared/codexIndex'
import type { CodexInput } from '../shared/codexProgress'
import {
  nextCodexTarget, nextCodexTargetFromIds, codexHintText, codexHintTextOf,
} from '../shared/codexHints'

function input(over: Partial<CodexInput> = {}): CodexInput {
  return {
    level: 1, stats: emptyStats(), inventory: [], equipped: emptyEquipped(),
    visited: ['cun'], ...over,
  }
}

describe('图鉴下一目标提示', () => {
  it('开局指向门槛最低的未点亮条目：竹叶青，文案说明怎么点亮', () => {
    const t = nextCodexTarget(input())!
    expect(t.id).toBe('mob:zhuyeqing')
    expect(t.how).toContain('击杀')
    expect(t.how).toContain('1')
    expect(codexHintText(input())).toContain('下一步：点亮「竹叶青」')
  })

  it('杀过两条蛇后，门槛同为 1 的守关精英排在前面', () => {
    const t = nextCodexTarget(input({ stats: { ...emptyStats(), kills: 5 } }))!
    expect(t.id).toBe('mob:elite')
    expect(t.how).toContain('守关精英')
  })

  it('只差一座驿站时指向那座驿站，并说明踏勘方式', () => {
    const lit = CODEX_ENTRIES.map((e) => e.id).filter((id) => id !== 'landmark:guji4')
    const t = nextCodexTargetFromIds(lit)!
    expect(t.id).toBe('landmark:guji4')
    expect(t.how).toContain('驿站')
  })

  it('全点亮或无合法条目返回 null，提示为空串', () => {
    expect(nextCodexTargetFromIds(CODEX_ENTRIES.map((e) => e.id))).toBeNull()
    expect(nextCodexTargetFromIds([])).not.toBeNull()
    expect(codexHintTextOf(null)).toBe('')
    expect(nextCodexTargetFromIds(null as never)?.id).toBe('mob:zhuyeqing')
    expect(nextCodexTargetFromIds(['', 42 as never, '__proto__'])).not.toBeNull()
  })

  it('坏输入不抛：null / 缺 stats / 数组 equipped', () => {
    expect(nextCodexTarget(null)).toBeNull()
    expect(codexHintText(null)).toBe('')
    expect(nextCodexTarget({ level: 1 } as never)).toBeNull()
    expect(nextCodexTarget(input({ equipped: [] as never }))).toBeNull()
  })
})
