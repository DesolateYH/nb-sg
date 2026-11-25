/**
 * 打造计数层的不变量审计（纯函数，无 DOM / 网络 / 控制台副作用）。
 *
 * 页头汇总、整板门禁、四格读数、红点、缺料文案此前各自单测，但"这些函数彼此
 * 一致"没被钉住：count 清洗一旦在某一处改了口径，页头说缺料而红点说可造，
 * 玩家会以为看错了。这里用固定种子生成一批背包/五铢/等级样本，逐条查跨函数
 * 不变量；同种子两次调用逐字段相同，不被调用顺序带偏。
 *
 * 独立成模块而非挂到 craftCount.ts，是因为它要同时读 craftCount 与 craftInfo，
 * 后者已依赖 craftCount —— 放在这里避免反向导入形成环。
 */
import { RECIPES } from '../../shared/craft'
import {
  cleanCount,
  countOfItem,
  shortOf,
  recipeCounts,
  craftCountBoard,
  craftBoardRows,
  craftBoardText,
  craftCountBadge,
  materialShortText,
} from './craftCount'
import { craftSummary } from './craftInfo'
import type { InventorySlot, ItemId } from '../../shared/types'

export interface CraftCountAudit {
  ok: boolean
  samples: number
  mismatch: string[]
}

/** 固定种子 LCG：审计可复现，调用顺序不影响结果。 */
function auditRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 对打造计数层做确定性一致性抽查。samples 非整数 / 负数按 0，上限 1000 防跑飞。
 * 静态守则 + 随机样本：页头汇总与整板门禁逐字段相同、四格读数和文本与 board 同源、
 * 红点遵守优先级、缺料文案与缺口一致、同输入两次派生完全相同、加料不减计数。
 */
export function craftCountAudit(samples = 200): CraftCountAudit {
  const total = Number.isInteger(samples) ? Math.max(0, Math.min(1000, samples)) : 0
  const mismatch: string[] = []

  if (cleanCount(2.9) !== 2 || cleanCount(NaN) !== 0 ||
      cleanCount(1e20) !== Number.MAX_SAFE_INTEGER) {
    mismatch.push('cleanCount static')
  }
  if (craftBoardRows(null as never).length !== 0 ||
      craftCountBadge(null as never) !== '') {
    mismatch.push('null board')
  }

  const rand = auditRng(0x6ca17d5)
  const ids: ItemId[] = RECIPES.flatMap((r) => r.costs.map((c) => c.itemId))

  for (let k = 0; k < total; k++) {
    const size = 1 + Math.floor(rand() * 10)
    const inv: InventorySlot[] = []
    for (let i = 0; i < size; i++) {
      const roll = rand()
      const count = roll < 0.15 ? NaN : roll < 0.3 ? -1 : roll < 0.45 ? 2.9
        : roll < 0.6 ? Math.floor(rand() * 20) : roll < 0.7 ? 1e20
          : Math.floor(rand() * 8)
      inv.push({ itemId: ids[Math.floor(rand() * ids.length)], count } as InventorySlot)
    }
    const wuzhu = rand() < 0.2 ? NaN : Math.floor(rand() * 500)
    const level = rand() < 0.2 ? NaN : 1 + Math.floor(rand() * 30)
    const nearSmith = rand() >= 0.5

    const board = craftCountBoard(inv, wuzhu, level, nearSmith)
    const summary = craftSummary(inv, wuzhu, level, nearSmith)
    if (board.craftable !== summary.craftable ||
        board.levelLocked !== summary.levelLocked ||
        board.shortMaterials !== summary.shortMaterials ||
        board.shortMoney !== summary.shortMoney) {
      mismatch.push(`sample ${k}: summary drift`)
    }

    const rows = craftBoardRows(board)
    const values = [
      board.craftable, board.levelLocked, board.shortMaterials, board.shortMoney,
    ]
    if (rows.length !== 4 || rows.some((r, i) => r.value !== values[i])) {
      mismatch.push(`sample ${k}: board rows drift`)
    }
    const text = craftBoardText(board)
    if (!rows.every((r) => text.includes(`${r.name} ${r.value}`))) {
      mismatch.push(`sample ${k}: board text drift`)
    }
    const badge = craftCountBadge(board)
    if (board.craftable > 0 && badge !== `可造 ${board.craftable}`) {
      mismatch.push(`sample ${k}: badge craftable`)
    }
    if (board.craftable === 0 && board.shortMaterials > 0 &&
        badge !== `缺料 ${board.shortMaterials}`) {
      mismatch.push(`sample ${k}: badge material priority`)
    }
    if (!['可造', '缺料', '缺钱', '等级未到'].some((p) => badge.startsWith(p))) {
      mismatch.push(`sample ${k}: badge shape ${badge}`)
    }

    for (const rr of board.rows) {
      const shortText = materialShortText(rr.materialRows)
      const anyShort = rr.materialRows.some((x) => x.short > 0)
      if (anyShort !== (shortText !== '')) {
        mismatch.push(`sample ${k}: material text drift`)
      }
    }

    // 缺口口径：对合法的非负数，shortOf 等于向下取整后的差值。
    const want = Math.floor(rand() * 20)
    const have = Math.floor(rand() * 20)
    if (shortOf(want, have) !== Math.max(0, want - have)) {
      mismatch.push(`sample ${k}: shortOf drift`)
    }

    // 同输入两次派生完全相同。
    const again = craftCountBoard(inv, wuzhu, level, nearSmith)
    if (JSON.stringify(again) !== JSON.stringify(board) ||
        craftBoardText(again) !== text || craftCountBadge(again) !== badge) {
      mismatch.push(`sample ${k}: non-deterministic`)
    }

    // 往背包加一件同类材料，计数绝不下降。
    const probe = ids[0]
    const base = countOfItem(inv, probe)
    const more = countOfItem(
      [...inv, { itemId: probe, count: 3 } as InventorySlot], probe,
    )
    if (more < base) mismatch.push(`sample ${k}: count not monotone`)
    if (recipeCounts(null, inv).length !== 0) {
      mismatch.push(`sample ${k}: null recipe rows`)
    }
  }

  return { ok: mismatch.length === 0, samples: total, mismatch }
}
