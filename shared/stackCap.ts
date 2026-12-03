/**
 * 异常叠层上限说明（纯派生）。
 *
 * 玩家看到「追魂风箭 ×7」时想知道还能叠多少。上限来自 shared/status.ts 的
 * StatusDef.maxStacks，未设置的状态按一层处理（与 tickStatuses 的默认一致）。
 */
import { STATUSES, type StatusId } from './status'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 异常的叠层说明：「X 最多叠 N 层」或「X 不可叠加」。未知 id 返回空串 */
export function stackCapLine(id: StatusId): string {
  if (!hasOwn(STATUSES, id)) return ''
  const def = STATUSES[id]
  const cap = def.maxStacks ?? 1
  return cap > 1 ? `${def.name} 最多叠 ${cap} 层` : `${def.name} 不可叠加`
}
