import { describe, expect, it } from 'vitest'
import { cdAuditLines } from '../shared/cdAuditLines'

describe('cdAuditLines CD 审计的文字清单', () => {
  it('全部符合档位时只给一句说明，并注明官方四招不参与比对', () => {
    expect(cdAuditLines('jianshi')).toEqual(['CD 全部符合档位（官方四招不参与比对）'])
  })

  it('有不符的招式时先给数量，再逐招写出实际 CD 与档位秒数', () => {
    const lines = cdAuditLines('youxia')
    expect(lines[0]).toMatch(/^与档位不符 \d+ 招$/)
    expect(lines).toContain('风驰箭走：CD 8 秒，档位 6 秒')
    expect(lines.length).toBe(Number(lines[0].match(/\d+/)![0]) + 1)
  })

  it('未知职业同样只给全部符合的说明', () => {
    expect(cdAuditLines('nope' as never)).toEqual(['CD 全部符合档位（官方四招不参与比对）'])
  })
})
