/**
 * 跨表体检的守门回归：真实审计自己报 ok=false（或两次采集不一致）时，
 * 汇总报告不能仍然全绿。只 mock 本模块独有的两个审计入口，其余走真表。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  eventsOk: true,
  eventsDefs: 9,
  alternateBounds: false,
  boundCalls: 0,
}))

vi.mock('../shared/world/worldEvents', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../shared/world/worldEvents')>()
  return {
    ...actual,
    auditWorldEvents: () => ({
      defs: state.eventsDefs,
      uniqueIds: state.eventsDefs,
      uniqueProvinces: state.eventsDefs,
      provincesKnown: true,
      kindsValid: true,
      periodsValid: true,
      windowsWithinPeriod: true,
      deterministic: true,
      badTickSafe: true,
      ok: state.eventsOk,
    }),
  }
})

vi.mock('../shared/world/worldBoundsAudit', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../shared/world/worldBoundsAudit')>()
  return {
    ...actual,
    worldBoundsAudit: () => {
      state.boundCalls += 1
      const r = actual.worldBoundsAudit()
      if (!state.alternateBounds) return r
      return { ...r, failures: state.boundCalls % 2 === 1 ? [] : [`probe-${state.boundCalls}`] }
    },
  }
})

import { worldCrossAudit } from '../shared/world/worldCrossAudit'

beforeEach(() => {
  state.eventsOk = true
  state.eventsDefs = 9
  state.alternateBounds = false
  state.boundCalls = 0
})

describe('worldCrossAudit —— 真审计失败不得被汇总抹掉', () => {
  it('事件审计 ok=false 但问题清单为空时，汇总仍判失败', () => {
    state.eventsOk = false
    state.eventsDefs = 8
    const r = worldCrossAudit()
    expect(r.parts.events.ok).toBe(false)
    expect(r.problems.some((p) => p.startsWith('事件:'))).toBe(true)
    expect(r.ok).toBe(false)
  })

  it('两次采集不一致时，确定性为假且报告不得判通过', () => {
    state.alternateBounds = true
    const r = worldCrossAudit()
    expect(r.deterministic).toBe(false)
    expect(r.ok).toBe(false)
  })
})
