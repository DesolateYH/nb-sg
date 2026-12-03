/**
 * CD 审计的文字清单（纯派生）。
 *
 * 把 shared/cdAudit.ts 的审计结果写成给人看的几行：先一行数量，再逐招写出
 * 实际 CD 与档位秒数。全部符合时只给一句说明。这份清单只用于开发与数据
 * 复核，不进入技能页给玩家看的文案。
 */
import { cdAuditOf } from './cdAudit'
import type { ClassId } from './types'

const ALL_OK = 'CD 全部符合档位（官方四招不参与比对）'

/** 某职业 CD 与档位不符的文字清单。全部符合或未知职业时只有一句 ALL_OK */
export function cdAuditLines(cls: ClassId): string[] {
  const rows = cdAuditOf(cls)
  if (rows.length === 0) return [ALL_OK]
  return [
    `与档位不符 ${rows.length} 招`,
    ...rows.map((r) => `${r.name}：CD ${r.cd} 秒，档位 ${r.expected} 秒`),
  ]
}
