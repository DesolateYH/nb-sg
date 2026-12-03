/**
 * CD 出处与档位审计（纯派生，只读）。
 *
 * shared/classes.ts 文件头写明：四招的 CD 用官方数，其余按档位表（见 shared/cdTier.ts）。
 * 这里把「哪些是官方数」列成表，并找出 CD 与档位对不上的招式。
 * 审计结果是给人看的清单，不改数据、不影响结算。
 */
import { MOVES } from './classes'
import { cdTierOf } from './cdTier'
import type { ClassId } from './types'

/** 官方公布过使用间隔的招式（classes.ts 文件头所列） */
export const OFFICIAL_CD: Readonly<Record<string, number>> = Object.freeze({
  霸王斧: 18,
  神工鬼斧: 12,
  惊雷裂地: 9,
  狂雷七星剑: 8,
})

export type CdSource = '官方公布' | '档位自创'

export interface CdMismatch {
  name: string
  level: number
  cd: number
  expected: number
}

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 某招 CD 的出处。只看名字，同名招式在不同职业里出现时视为同一出处 */
export function cdSourceOf(name: string): CdSource {
  return hasOwn(OFFICIAL_CD, name) ? '官方公布' : '档位自创'
}

/** 一个职业技能栏里 CD 与档位不符的招式。官方招式不比对；未知职业返回空数组 */
export function cdAuditOf(cls: ClassId): CdMismatch[] {
  if (!hasOwn(MOVES, cls)) return []
  const out: CdMismatch[] = []
  for (const m of MOVES[cls].moves) {
    if (cdSourceOf(m.name) === '官方公布') continue
    const expected = cdTierOf(m.spec)
    if (expected !== null && expected !== m.cd) {
      out.push({ name: m.name, level: m.level, cd: m.cd, expected })
    }
  }
  return out
}
