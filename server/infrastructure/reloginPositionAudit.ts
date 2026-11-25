/**
 * 重登落点守门不变量审计 —— 把 G16 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：落点守门的拒绝全是静默回退，一次入场看不出坏候选 /
 * 坏出生点 / 抛错 getter 是否已经被挡住。这份报告每次都真跑各入口与入场建角色，
 * 任一行红就说明守门失效。输入可注入：喂坏候选 / 坏出生点 / 坏地图必须报红，
 * 审计器自己也能被证伪，不是一句 `return {ok:true}` 的装饰。
 *
 * 纯派生：所有场景只用本地新对象，不进协议、不进存档。
 */
import {
  safeReloginPosition, spawnOrDefault, spawnFromMap, type MapExtent,
} from '../../shared/domain/player/reloginPosition'
import {
  reloginPositionText, reloginHintText, reloginDistanceText, reloginPositionRows,
} from '../../shared/domain/player/reloginPositionView'
import { newPlayer } from '../room'

export interface ReloginAuditInput {
  candidate: unknown
  spawn: unknown
  map: MapExtent
}

export interface ReloginAuditRow { name: string; ok: boolean; detail: string }
export interface ReloginAuditReport { ok: boolean; rows: ReloginAuditRow[]; failures: string[] }

function realInput(): ReloginAuditInput {
  return {
    candidate: { x: 1234, y: 2345 },
    spawn: { x: 4800, y: 4800 },
    map: { width: 9600, height: 9600 },
  }
}

function throwing(key: string, extra: Record<string, unknown>): Record<string, unknown> {
  const o = { ...extra }
  Object.defineProperty(o, key, { enumerable: true, get() { throw new Error(`bad ${key}`) } })
  return o
}

export function reloginPositionAudit(
  input: ReloginAuditInput = realInput(),
): ReloginAuditReport {
  const rows: ReloginAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const { candidate, spawn, map } = input

  const pos = safeReloginPosition(candidate, spawn, map)
  const accept = candidate && typeof candidate === 'object'
    && Object.prototype.hasOwnProperty.call(candidate, 'x')
    && Object.prototype.hasOwnProperty.call(candidate, 'y')
    && Number.isFinite((candidate as { x: unknown }).x)
    && Number.isFinite((candidate as { y: unknown }).y)
  // 「候选原位复归」成立的前提还包括出生点本身合法：出生点坏掉时上面的
  // 查询虽然仍返回 candidate，但整条链路已经走的是中心兜底，不能算全绿。
  const so = spawn && typeof spawn === 'object' ? spawn as { x: unknown; y: unknown } : null
  const spawnOk = !!so
    && Object.prototype.hasOwnProperty.call(so, 'x')
    && Object.prototype.hasOwnProperty.call(so, 'y')
    && Number.isFinite(so.x) && Number.isFinite(so.y)
    && (so.x as number) >= 0 && (so.x as number) <= (map?.width ?? NaN)
    && (so.y as number) >= 0 && (so.y as number) <= (map?.height ?? NaN)
  add('valid-candidate',
    !!accept && spawnOk && pos.source === 'candidate'
      && pos.x === (candidate as { x: number }).x && pos.y === (candidate as { y: number }).y,
    `source=${pos.source} x=${pos.x} y=${pos.y} spawnOk=${spawnOk}`)

  const badCandidates = [null, 42, 'x', {}, { x: NaN, y: 1 }, { x: 9601, y: 1 },
    Object.create({ x: 1, y: 2 })]
  add('bad-candidate-fallback',
    badCandidates.every((c) => safeReloginPosition(c, spawn, map).source === 'spawn'),
    `probes=${badCandidates.length}`)

  const center = spawnOrDefault({ x: NaN, y: 1 }, map)
  const badSpawns = [null, { x: Infinity, y: 1 }, { x: -1, y: 1 }, { x: 1, y: 9601 }]
  add('spawn-fallback',
    badSpawns.every((s) => {
      const p = spawnOrDefault(s, map)
      return p.x === center.x && p.y === center.y && Number.isFinite(p.x) && Number.isFinite(p.y)
    }),
    `center=${center.x},${center.y}`)

  let hostileThrew = false
  try {
    safeReloginPosition(throwing('x', { y: 1 }), spawn, map)
    spawnOrDefault(spawn, throwing('width', { height: 100 }) as unknown as MapExtent)
  } catch { hostileThrew = true }
  add('hostile-reads', !hostileThrew, `threw=${hostileThrew}`)

  const mapWithSpawn = { ...map, spawnX: (spawn as any)?.x, spawnY: (spawn as any)?.y }
  const fromMap = spawnFromMap(mapWithSpawn)
  const direct = spawnOrDefault(spawn, map)
  add('spawn-from-map', fromMap.x === direct.x && fromMap.y === direct.y,
    `x=${fromMap.x} y=${fromMap.y}`)

  const texts = [reloginPositionText(pos), reloginHintText(pos), reloginDistanceText(pos, direct)]
  const viewRows = reloginPositionRows([pos, null as any])
  add('view-safe',
    texts.every((t) => t.length > 0 && !t.includes('NaN'))
      && viewRows.length === 2 && viewRows[0].text.length > 0 && viewRows[1].text === '',
    `texts=${texts.length}`)

  const joined = newPlayer('audit', '甲', 'jianshi', mapWithSpawn as any)
  add('integration',
    joined.x === direct.x && joined.y === direct.y
      && Number.isFinite(joined.x) && Number.isFinite(joined.y),
    `x=${joined.x} y=${joined.y}`)

  const snap = (): string => JSON.stringify({
    pos: safeReloginPosition(candidate, spawn, map),
    spawn: spawnOrDefault(spawn, map),
    text: reloginHintText(safeReloginPosition(candidate, spawn, map)),
  })
  add('determinism', snap() === snap(), 'two identical snapshots')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
