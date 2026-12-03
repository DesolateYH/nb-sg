/**
 * CD 档位（demo 自创）。
 *
 * shared/classes.ts 文件头写明：官方只公布了四招的使用间隔，其余 CD 按招式
 * 类型分档，目的是「同类招式 CD 一致」。这里把那张档位表写成可查询的函数，
 * 供审计与测试使用。档位数值全部 demo 自创，官方没有对应数据。
 *
 * 判定顺序与档位表一致：先看原型（清除、治疗、增益、阵法、群攻），
 * 再对单体伤害看挂了什么异常（持续伤害 7、缚足 8，其余 6）。
 */
import type { AttackSpec } from './classes'
import { STATUSES, type StatusApply } from './status'

const DISPEL = 20
const HEAL = 8
const BUFF = 12
const FIELD = 12
const AOE = 10
const SINGLE = 6
const DOT = 7
const SLOW_OR_BIND = 8

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 招式按档位应有的 CD 秒数。非法原型返回 null，不猜 */
export function cdTierOf(spec: AttackSpec): number | null {
  if (!spec || typeof spec !== 'object') return null
  switch (spec.kind) {
    case 'dispel': return DISPEL
    case 'ally_heal':
    case 'ally_area': return HEAL
    case 'ally_buff':
    case 'ally_area_buff': return BUFF
    case 'arrow_field':
    case 'trap_field':
    case 'guard_field':
    case 'burn_field':
    case 'rain_field': return FIELD
    case 'self_aoe':
    case 'ground_aoe':
    case 'line_aoe': return AOE
    case 'targeted':
    case 'projectile': {
      const apps = ((spec as { applies?: StatusApply[] }).applies ?? [])
        .filter((a) => a && hasOwn(STATUSES, a.id))
      if (apps.some((a) => STATUSES[a.id].effect === 'dot')) return DOT
      if (apps.some((a) => STATUSES[a.id].harmful && STATUSES[a.id].effect === 'moveMul')) return SLOW_OR_BIND
      return SINGLE
    }
    default: return null
  }
}
