import { describe, expect, it } from 'vitest'
import { MOVES } from '../shared/classes'
import { cdAuditOf, cdSourceOf, OFFICIAL_CD } from '../shared/cdAudit'
import type { ClassId } from '../shared/types'

const CLASSES = Object.keys(MOVES) as ClassId[]

describe('cdAudit CD 出处与档位审计', () => {
  it('官方公布的四招标为官方出处，其余为档位自创', () => {
    expect(cdSourceOf('霸王斧')).toBe('官方公布')
    expect(cdSourceOf('狂雷七星剑')).toBe('官方公布')
    expect(cdSourceOf('饮血剑舞')).toBe('档位自创')
  })

  it('官方 CD 表与 classes.ts 的数据一致，不会悄悄漂移', () => {
    for (const cls of CLASSES) {
      for (const m of MOVES[cls].moves) {
        if (Object.prototype.hasOwnProperty.call(OFFICIAL_CD, m.name)) {
          expect(m.cd).toBe(OFFICIAL_CD[m.name])
        }
      }
    }
  })

  it('剑侍 CD 全部符合档位，审计为空', () => {
    expect(cdAuditOf('jianshi')).toEqual([])
  })

  it('审计列出与档位不符的招式，官方招式不参与比对', () => {
    const rows = cdAuditOf('youxia')
    expect(rows).toContainEqual({ name: '风驰箭走', level: 45, cd: 8, expected: 6 })
    expect(rows.some((r) => r.name === '霸王斧')).toBe(false)
    expect(cdAuditOf('haojie').map((r) => r.name)).not.toContain('惊雷裂地')
  })

  it('未知职业审计为空数组', () => {
    expect(cdAuditOf('nope' as never)).toEqual([])
  })
})
