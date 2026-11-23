import { type Grid } from '../../shared/pathfind'
import { ITEMS } from '../../shared/items'
import { type InventorySlot, type Input, type PlayerState } from '../../shared/types'

/** 按尺寸与填充值建格网（1 通路 / 0 墙）。 */
export function makeGrid(w: number, h: number, fill = 1): Grid {
  return { w, h, cells: new Uint8Array(w * h).fill(fill) }
}

export function openGrid(w: number, h: number): Grid {
  return makeGrid(w, h, 1)
}

/** 用字符串行画格网：'.' 通路、'#' 墙。错行/空图直接报错，免得静默造出坏夹具。 */
export function gridFrom(rows: string[]): Grid {
  if (rows.length === 0) throw new Error('gridFrom: empty rows')
  const w = rows[0]!.length
  if (rows.some((r) => r.length !== w)) throw new Error('gridFrom: ragged rows')
  const cells = new Uint8Array(w * rows.length)
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < w; x++) {
      const c = rows[y]![x]
      if (c !== '.' && c !== '#') throw new Error(`gridFrom: bad cell '${c}'`)
      cells[y * w + x] = c === '.' ? 1 : 0
    }
  }
  return { w, h: rows.length, cells }
}

/** 用真实 ITEMS 表校验 itemId：夹具里写错名字要当场炸，而不是测出一个假故事。 */
export function makeInventory(entries: ReadonlyArray<readonly [string, number]>): InventorySlot[] {
  return entries.map(([itemId, count]) => {
    if (!Object.prototype.hasOwnProperty.call(ITEMS, itemId)) {
      throw new Error(`makeInventory: unknown itemId ${itemId}`)
    }
    if (!Number.isSafeInteger(count) || count <= 0) {
      throw new Error(`makeInventory: count must be a positive integer, got ${count}`)
    }
    return { itemId: itemId as InventorySlot['itemId'], count }
  })
}

/** seq 与子步严格 1:1，这里给出从 0 开始的连续空输入。 */
export function makeInputSeq(n: number): Input[] {
  return Array.from({ length: n }, (_, seq) => ({ seq, cmd: null }))
}

/** 只给测试用得到的字段，其余保持可用默认；测试只覆盖它关心的部分。 */
export type PlayerPatch = Partial<Pick<PlayerState,
  'id' | 'nickname' | 'x' | 'y' | 'vx' | 'vy' | 'hp' | 'maxHp' | 'level' | 'exp'>>

export function makePlayer(patch: PlayerPatch = {}): PlayerPatch & { hp: number; maxHp: number; inventory: InventorySlot[] } {
  const maxHp = patch.maxHp ?? 100
  return {
    id: 'p1', nickname: 'tester', x: 0, y: 0, vx: 0, vy: 0,
    hp: maxHp, maxHp, level: 1, exp: 0, inventory: [],
    ...patch,
    ...(patch.hp === undefined ? { hp: maxHp } : {}),
  }
}
