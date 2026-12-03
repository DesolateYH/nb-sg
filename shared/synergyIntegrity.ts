/**
 * 招式表数据自检（纯派生，只读）。
 *
 * 招式表是手写的，协同、条件加成与异常说明都假定其中引用的状态 id 真实存在、
 * 同职业内招式名唯一（协同按名字匹配）。这里把这两条检查写成函数，改表后
 * 跑一次即可发现悬空引用。默认检查 shared/classes.ts 的 MOVES；
 * 也可以传入别的表（测试用）。返回问题清单，空数组表示通过。
 */
import { MOVES, type MoveDef } from './classes'
import { STATUSES } from './status'

type Table = Readonly<Record<string, { moves: readonly MoveDef[] }>>

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 一招 spec 里所有引用的状态 id */
function statusRefsOf(m: MoveDef): string[] {
  const s = m.spec as {
    applies?: { id: string }[]
    consumeStacks?: { id: string }
    lifesteal?: { id: string }
    forcedCritWhen?: string[]
  }
  const ids = (s.applies ?? []).map((a) => a.id)
  if (s.consumeStacks) ids.push(s.consumeStacks.id)
  if (s.lifesteal) ids.push(s.lifesteal.id)
  ids.push(...(s.forcedCritWhen ?? []))
  return ids
}

/** 检查表里的状态引用与招式名。返回人可读的问题清单，空数组即通过 */
export function synergyIntegrityProblems(table: Table = MOVES): string[] {
  const problems: string[] = []
  for (const cls of Object.keys(table)) {
    const seen = new Set<string>()
    for (const m of table[cls].moves) {
      if (seen.has(m.name)) problems.push(`${cls} 招式名重复：${m.name}`)
      seen.add(m.name)
      for (const id of statusRefsOf(m)) {
        if (!hasOwn(STATUSES, id)) problems.push(`${cls}:${m.name} 挂了未知状态 ${id}`)
      }
    }
  }
  return problems
}
