import { describe, it, expect } from 'vitest'
import { CODEX_SETS } from '../shared/codexSetBonus'
import { nextSetTarget } from '../shared/codexSetMilestone'
import { emptyStats } from '../shared/stats'
import type { CodexInput } from '../shared/codexProgress'

const base = (inventory: CodexInput['inventory'] = []): CodexInput => ({
  level: 1, stats: emptyStats(), inventory, equipped: {} as CodexInput['equipped'], visited: [],
})
const slot = (itemId: string) => ({ itemId, count: 1 }) as unknown as CodexInput['inventory'][number]

describe('codexSetMilestone.nextSetTarget 并列时取先出现的套装', () => {
  it('六套都没有任何道具时取列表里第一套', () => {
    expect(nextSetTarget(base())?.setId).toBe(CODEX_SETS[0].id)
  })

  it('两套各拥有 1 件（并列）时取排在前面的那一套', () => {
    // 初行布衣（tiejian）与桃杖布衣（taomuzhang）都是 1/2，前者先出现
    const t = nextSetTarget(base([slot('tiejian'), slot('taomuzhang')]))
    expect(t?.setId).toBe('chuhang')
    expect(t?.owned).toBe(1)
  })
})
