import { describe, expect, it } from 'vitest'
import { KEY } from '../client/input/Keys'
import { UI_ALLOWED_KEYS } from '../client/input/uiAllowedKeys'
import { uiKeyGateAudit } from '../client/ui/uiKeyGateReadout'

/** 变异硬化：真实放行集合的自检必须为空；被篡改的集合要逐条报出，不能被判成一致。 */
describe('uiKeyGateAudit 变异硬化', () => {
  it('真实导出的放行集合通过自检，报告为空数组', () => {
    expect(uiKeyGateAudit()).toEqual([])
  })

  it('放行集合里混进游戏键（金创药）时报出「不应落在放行集合」', () => {
    const bad = new Set<string>([...UI_ALLOWED_KEYS, KEY.useMedicine])
    const out = uiKeyGateAudit(bad)
    expect(out.some((m) => m.includes('不应落在放行集合'))).toBe(true)
  })

  it('空的候选集合报出集合不符，并逐个点名六个开关键', () => {
    const out = uiKeyGateAudit(new Set<string>())
    expect(out).toContain('放行键集与 UI_ALLOWED_KEYS 不符')
    expect(out).toContain(`${KEY.chat}：不在放行集合`)
    expect(out).toContain(`${KEY.map}：不在放行集合`)
  })
})
