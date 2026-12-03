/**
 * 家园布局的净化 —— 存档与网络快照**共用同一份规则**。
 *
 * 和 `inventorySanitize` / `sanitizeStats` 同一条论证：离线待保存那份是
 * `profileOf` 的原样拷贝、绕过仓储直接进领域入口，所以只有这里守得住；
 * 客户端收到的 `self.homestead` 同样是外部输入，也走这一个函数。
 *
 * 逐条重建而不是信任入参：
 * - 建筑 id 用 `isBuildingId`（Map 查表，天然挡 `toString` 这类原型键）；
 * - 坐标必须是安全整数，等级夹到该建筑自己的上限（装饰恒 1 级）；
 * - 每放一栋都用**当时的家园等级**过 `place`，超地块/重叠的条目直接丢掉。
 *   繁荣度只增不减 → 等级单调不减 → 留下的每一栋在最终布局里仍然合法。
 * - 扩建次数夹在 0..HOMESTEAD_MAX_LEVEL-1；等级本身不存，每次现算。
 */
import { HOMESTEAD_MAX_LEVEL, isBuildingId } from '../../homestead/catalog'
import { homesteadLevel } from '../../homestead/expansion'
import { place } from '../../homestead/layout'
import { maxBuildingLevel } from '../../homestead/upgrade'
import type { HomesteadBuildingId, HomesteadLayout } from '../../homestead/types'

const EMPTY: HomesteadLayout = { buildings: [], expansions: 0 }

const int = (v: unknown): number | null =>
  typeof v === 'number' && Number.isSafeInteger(v) ? v : null

export function sanitizeHomestead(raw: unknown): HomesteadLayout {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY, buildings: [] }
  const o = raw as Record<string, unknown>
  const rawExp = int(o.expansions)
  const expansions = rawExp !== null && rawExp > 0
    ? Math.min(rawExp, HOMESTEAD_MAX_LEVEL - 1)
    : 0

  let out: HomesteadLayout = { buildings: [], expansions }
  const list = Array.isArray(o.buildings) ? o.buildings : []
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue
    const b = entry as Record<string, unknown>
    if (!isBuildingId(b.id)) continue
    const gx = int(b.gx)
    const gy = int(b.gy)
    if (gx === null || gy === null) continue
    const id = b.id as HomesteadBuildingId
    const want = int(b.level)
    const level = Math.min(want !== null && want >= 1 ? want : 1, maxBuildingLevel(id))
    // place 写死 1 级，摆下之后把真实等级补回去
    const next = place(out, id, gx, gy, homesteadLevel(out))
    if (!next) continue
    const placed = next.buildings[next.buildings.length - 1]
    out = {
      ...next,
      buildings: [...next.buildings.slice(0, -1), { ...placed, level }],
    }
  }
  return out
}
