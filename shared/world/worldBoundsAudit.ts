import {
  WORLD_SCALE, PROVINCE_SIZE, PROVINCE_GRID, GREATER_W, GREATER_H,
  provinceCell, neighborProvinces, worldAt, provinceAt, worldInBounds, clampToWorld,
} from './worldBounds'

export interface AuditInput { scale: number; provinceSize: number; grid: readonly (readonly string[])[] }
export interface AuditRow { name: string; ok: boolean; detail: string }
export interface AuditReport { ok: boolean; rows: AuditRow[]; failures: string[] }

function realInput(): AuditInput { return { scale: WORLD_SCALE, provinceSize: PROVINCE_SIZE, grid: PROVINCE_GRID } }

export function worldBoundsAudit(input: AuditInput = realInput()): AuditReport {
  const rows: AuditRow[] = []
  const add = (name: string, ok: boolean, detail: string) => rows.push({ name, ok, detail })
  const { scale, provinceSize, grid } = input
  const flat = grid.flat()
  add('scale-shape', scale === WORLD_SCALE && grid.length === scale && grid.every((r) => r.length === scale), `scale=${scale} grid=${grid.length}`)
  add('unique-ids', flat.length === scale * scale && new Set(flat).size === flat.length, `flat=${flat.length} unique=${new Set(flat).size}`)
  const unknown = flat.filter((id) => provinceCell(id) === null)
  add('known-ids', unknown.length === 0, unknown.length ? `unknown: ${unknown.join(',')}` : 'all known')

  // 光看「id 合法且唯一」不够：把 beimo 摆到 (2,2) 仍是一张 3×3 合法格栅，
  // 但它与 provinceCell/worldAt 的真实映射矛盾。必须逐格核对注入格栅与模块。
  const mismatch: string[] = []
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      const cell = provinceCell(grid[row][col])
      if (!cell || cell.col !== col || cell.row !== row) {
        mismatch.push(`${grid[row][col]}@(${col},${row})`)
      }
    }
  }
  add('grid-consistency', mismatch.length === 0,
    mismatch.length ? `mismatch: ${mismatch.join(',')}` : 'grid matches provinceCell map')
  add('dimensions', provinceSize === PROVINCE_SIZE && provinceSize * scale === GREATER_W, `size=${provinceSize} scale=${scale} W=${GREATER_W}`)
  const asymmetric = flat.filter((id) => {
    if (!provinceCell(id)) return false
    const ns = neighborProvinces(id) ?? []
    return ns.some((n) => !(neighborProvinces(n) ?? []).some((x) => x === id))
  })
  add('neighbor-symmetry', asymmetric.length === 0, asymmetric.length ? `asymmetric: ${asymmetric.join(',')}` : 'all symmetric')
  const half = provinceSize / 2
  const badCenter = flat.filter((id) => {
    if (!provinceCell(id)) return false
    const p = worldAt(id, half, half)
    return !p || provinceAt(p.x, p.y) !== id
  })
  add('center-roundtrip', badCenter.length === 0, badCenter.length ? `bad: ${badCenter.join(',')}` : 'all roundtrip')
  let missing = 0
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    const x = ((i + 0.5) * GREATER_W) / 9
    const y = ((j + 0.5) * GREATER_H) / 9
    if (!worldInBounds(x, y) || provinceAt(x, y) === null) missing++
  }
  add('coverage', missing === 0, `${81 - missing}/81 sample cells covered`)
  const guardsOk = !worldInBounds(NaN, 0) && !worldInBounds(Infinity, 0)
    && Number.isFinite(clampToWorld(NaN, NaN).x) && provinceAt(1e308, 0) === null
  add('finite-guards', guardsOk, `guards=${guardsOk}`)
  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
