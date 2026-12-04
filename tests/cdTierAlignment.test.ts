import { describe, expect, it } from 'vitest'
import { MOVES } from '../shared/classes'
import { cdAuditOf } from '../shared/cdAudit'
import type { ClassId } from '../shared/types'

const cdOf = (cls: ClassId, name: string): number => {
  const m = MOVES[cls].moves.find((x) => x.name === name)
  if (!m) throw new Error(`招式不存在：${name}`)
  return m.cd
}

describe('CD 与档位对齐（审计清单里的 9 招）', () => {
  // 天降甘霖：ally_area 己方治疗，档位 8。注释与测试都没有给 CD 20 的理由，
  // 数值疑似抄自同职业的太极清灵术（清除异常，档位 20），按档位对齐。
  it('天降甘霖：无例外理由，CD 对齐己方治疗档位 8', () => {
    expect(cdOf('xianshushi', '天降甘霖')).toBe(8)
    expect(cdAuditOf('xianshushi')).toEqual([])
  })

  // 例外：带条件加成的招式保留原 CD，不按单体档 6 对齐。审计仍会列出它，
  // 这里钉住「保留的是哪个值」，改动时必须同步说明理由。
  it('灵飞尊威：带条件加成（高血追加）为例外，CD 保留 10', () => {
    expect(cdOf('huanling', '灵飞尊威')).toBe(10)
    expect(cdAuditOf('huanling').map((r) => r.name)).toContain('灵飞尊威')
  })

  // 例外：破盾追加（目标有护盾时直接击破并追加伤害）是条件加成，保留 CD 12。
  it('铃引秘箓：带条件加成（破盾追加）为例外，CD 保留 12', () => {
    expect(cdOf('huanling', '铃引秘箓')).toBe(12)
    expect(cdAuditOf('huanling').map((r) => r.name)).toContain('铃引秘箓')
  })

  // 例外：按盾加伤是条件加成，线形群攻的档位 10 之上保留 CD 12。
  it('灵蝶翩幻梦：带条件加成（按盾加伤）为例外，CD 保留 12', () => {
    expect(cdOf('huanling', '灵蝶翩幻梦')).toBe(12)
    expect(cdAuditOf('huanling').map((r) => r.name)).toContain('灵蝶翩幻梦')
  })

  // 罡风唤雪铃：只挂摄魂（DoT，档位 7），没有条件加成，注释也没给 CD 12 的理由，对齐档位。
  it('罡风唤雪铃：无例外理由，CD 对齐 DoT 档位 7', () => {
    expect(cdOf('huanling', '罡风唤雪铃')).toBe(7)
    expect(cdAuditOf('huanling').map((r) => r.name)).not.toContain('罡风唤雪铃')
  })

  // 万箭穿心：rain_field（阵法，档位 12），缚足是控制状态而非条件加成，注释也没给 CD 14 的理由，对齐档位。
  it('万箭穿心：无例外理由，CD 对齐阵法档位 12', () => {
    expect(cdOf('youxia', '万箭穿心')).toBe(12)
    expect(cdAuditOf('youxia').map((r) => r.name)).not.toContain('万箭穿心')
  })

  // 例外：按追魂风箭层数追加伤害（消耗层数）是条件加成，保留 CD 10。
  it('追风逐电：带条件加成（消耗层数追加）为例外，CD 保留 10', () => {
    expect(cdOf('youxia', '追风逐电')).toBe(10)
    expect(cdAuditOf('youxia').map((r) => r.name)).toContain('追风逐电')
  })

  // 例外：低血追加与「带异常必定暴击」都是条件加成，保留 CD 10。
  it('星火长羽：带条件加成（低血追加、带异常必暴）为例外，CD 保留 10', () => {
    expect(cdOf('youxia', '星火长羽')).toBe(10)
    expect(cdAuditOf('youxia').map((r) => r.name)).toContain('星火长羽')
  })

  // 例外：吸血比例随追魂层数提升，是条件加成。既有 cdAudit / cdAuditLines 测试
  // 把它钉为「与档位不符」的已知项，改成 6 会破坏那些断言，所以保留 8。
  it('风驰箭走：带条件加成（按层数吸血）为例外，CD 保留 8，既有审计测试仍钉住它', () => {
    expect(cdOf('youxia', '风驰箭走')).toBe(8)
    expect(cdAuditOf('youxia').map((r) => r.name)).toContain('风驰箭走')
  })
})
