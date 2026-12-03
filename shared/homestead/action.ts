/**
 * 家园动作的**权威判定**：摆、升、拆、扩建。纯函数，服务端与客户端共用。
 *
 * 把 `canPlace` / `upgradeBuilding` / `expand` 这几条既有规则连同「五铢够不够」
 * 合成一次决策，返回 (是否成功, 原因, 新布局, 花费)。服务端只负责按结果扣钱、
 * 发通知、写回状态；规则本身一处定义，两端同值。
 *
 * ⚠ 花费与全部数值 demo 自创，官方无此数据。
 */
import { buildingDef, isBuildingId } from './catalog'
import { canPlace, buildingAt, place, removeAt } from './layout'
import { canExpand, expand, homesteadLevel } from './expansion'
import { canUpgrade, upgradeBuilding, upgradeCost } from './upgrade'
import type { HomesteadBuildingId, HomesteadLayout, PlacedBuilding } from './types'

export interface HomesteadAction {
  ok: boolean
  /** 失败原因。玩家可读；成功时是空串 */
  reason: string
  /** 动作后的新布局。失败时原样返回，绝不半改 */
  layout: HomesteadLayout
  /** 本次要花的五铢。失败恒 0 */
  cost: number
}

const EMPTY: HomesteadLayout = { buildings: [], expansions: 0 }

/** 坏布局一律当空地。不抛异常、不改入参 */
const base = (l: HomesteadLayout | null | undefined): HomesteadLayout =>
  l && typeof l === 'object' && Array.isArray(l.buildings) ? l : EMPTY

const fail = (reason: string, l: HomesteadLayout): HomesteadAction =>
  ({ ok: false, reason, layout: l, cost: 0 })

const validCell = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v)

/** 五铢够不够。**用 `!(a >= b)`**：NaN 会让 `<` 恒 false，坏钱袋能白拿东西 */
const canPay = (wuzhu: number, cost: number): boolean =>
  typeof wuzhu === 'number' && Number.isFinite(wuzhu) && wuzhu >= cost

/** 摆一栋。id / 坐标 / 家园等级 / 五铢 四道闸，全过才改布局 */
export function planPlace(
  layout: HomesteadLayout | null | undefined,
  wuzhu: number,
  id: unknown,
  gx: unknown,
  gy: unknown,
): HomesteadAction {
  const l = base(layout)
  if (!isBuildingId(id)) return fail('未知建筑', l)
  if (!validCell(gx) || !validCell(gy)) return fail('坐标非法', l)
  const level = homesteadLevel(l)
  const check = canPlace(l, id as HomesteadBuildingId, gx, gy, level)
  if (!check.ok) return fail(check.reason, l)
  const cost = buildingDef(id)?.cost ?? 0
  if (!canPay(wuzhu, cost)) return fail('五铢不够', l)
  const next = place(l, id as HomesteadBuildingId, gx, gy, level)
  return next ? { ok: true, reason: '', layout: next, cost } : fail('摆不下去', l)
}

/** 升一格子上那栋。装饰固定 1 级、家园等级不够都由 canUpgrade 判 */
export function planUpgrade(
  layout: HomesteadLayout | null | undefined,
  wuzhu: number,
  gx: unknown,
  gy: unknown,
): HomesteadAction {
  const l = base(layout)
  if (!validCell(gx) || !validCell(gy)) return fail('坐标非法', l)
  const hit: PlacedBuilding | null = buildingAt(l, gx, gy)
  if (!hit) return fail('没有建筑', l)
  const level = homesteadLevel(l)
  const check = canUpgrade(hit, level)
  if (!check.ok) return fail(check.reason, l)
  const cost = upgradeCost(hit.id, hit.level)
  if (!canPay(wuzhu, cost)) return fail('五铢不够', l)
  const r = upgradeBuilding(l, gx, gy, level)
  return r.upgraded ? { ok: true, reason: '', layout: r.layout, cost } : fail('升不上去', l)
}

/** 拆掉一格上的建筑。不退钱 —— 拆了还能原价再造，等于无成本换位置 */
export function planRemove(
  layout: HomesteadLayout | null | undefined,
  gx: unknown,
  gy: unknown,
): HomesteadAction {
  const l = base(layout)
  if (!validCell(gx) || !validCell(gy)) return fail('坐标非法', l)
  const r = removeAt(l, gx, gy)
  if (!r.removed) return fail('没有建筑', l)
  return { ok: true, reason: '', layout: r.layout, cost: 0 }
}

/** 买一次扩建。钱与满级由 canExpand 判 */
export function planExpand(
  layout: HomesteadLayout | null | undefined,
  wuzhu: number,
): HomesteadAction {
  const l = base(layout)
  const check = canExpand(l, wuzhu)
  if (!check.ok) return fail(check.reason, l)
  const r = expand(l, wuzhu)
  if (!r) return fail('扩建失败', l)
  return { ok: true, reason: '', layout: r.layout, cost: r.cost }
}
