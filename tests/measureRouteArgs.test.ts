import { describe, it, expect } from 'vitest'
import { parseOnlySpec, argErrorText } from '../shared/measureRouteArgs'

describe('measure-route --only 参数解析', () => {
  it('合法格式给出职业/等级/模式', () => {
    expect(parseOnlySpec('jianshi:12:solo')).toEqual({
      ok: true, spec: { cls: 'jianshi', level: 12, mode: 'solo' },
    })
    expect(parseOnlySpec('haojie:25:party')).toEqual({
      ok: true, spec: { cls: 'haojie', level: 25, mode: 'party' },
    })
  })

  it('缺 mode 给出专门的原因与文案', () => {
    const r = parseOnlySpec('jianshi:12')
    expect(r).toEqual({ ok: false, reason: 'missing-mode' })
    if (!r.ok) expect(argErrorText(r)).toMatch(/缺.*mode/)
  })

  it('缺整段值时也给出专门原因', () => {
    const r = parseOnlySpec(undefined)
    expect(r).toEqual({ ok: false, reason: 'missing-value' })
    if (!r.ok) expect(argErrorText(r)).toContain('--only')
  })
})
