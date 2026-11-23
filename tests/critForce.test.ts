import { describe, expect, it } from 'vitest'
import { forcedCritFromStatuses, FORCED_CRIT_STATUS_IDS } from '../shared/crit'
import type { StatusInstance } from '../shared/status'

const st = (id: string, remain = 5): StatusInstance =>
  ({ id: id as StatusInstance['id'], remain, mag: 0, acc: 0, stacks: 1 })

describe('必定暴击：目标带追魂或缚足时触发（官方游侠110级矢灵镇雷霆）', () => {
  it('追魂 / 缚足任一存在即返回 true', () => {
    expect(forcedCritFromStatuses([st('zhuihun')])).toBe(true)
    expect(forcedCritFromStatuses([st('fuzu')])).toBe(true)
  })

  it('没有相关状态时返回 false', () => {
    expect(forcedCritFromStatuses([])).toBe(false)
    expect(forcedCritFromStatuses([st('zhongdu')])).toBe(false)
  })

  it('demo 扩展：追魂风箭也算追魂一族，必暴生效', () => {
    expect(FORCED_CRIT_STATUS_IDS).toContain('zhuihunfengjian')
    expect(forcedCritFromStatuses([st('zhuihunfengjian')])).toBe(true)
  })

  it('已到期（remain<=0）与脏条目不算数', () => {
    expect(forcedCritFromStatuses([st('zhuihun', 0)])).toBe(false)
    expect(forcedCritFromStatuses([st('fuzu', -1)])).toBe(false)
    expect(forcedCritFromStatuses([null as unknown as StatusInstance])).toBe(false)
    expect(forcedCritFromStatuses([{ ...st('zhuihun'), remain: Number.NaN }])).toBe(false)
    expect(forcedCritFromStatuses(undefined as unknown as StatusInstance[])).toBe(false)
  })

  it('自定义 id 列表时只认传入的那一组', () => {
    expect(forcedCritFromStatuses([st('zhuihun')], ['fuzu'])).toBe(false)
    expect(forcedCritFromStatuses([st('fuzu')], ['fuzu'])).toBe(true)
  })
})
