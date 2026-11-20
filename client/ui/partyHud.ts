import { PARTY_MAX } from '../../shared/party'
import { hpColor } from '../render/hpbar'

/**
 * HUD 队伍血条的**数据层**：纯函数，不碰 Phaser / DOM，可在 node 里单测。
 *
 * 为什么需要它：左上角的 HUD 面板只画自己那一条血，可队伍最多四人 ——
 * 队友还剩多少血、谁倒了，战斗中一眼要读，却只能靠看他们头顶那条小血条
 * （离得远时根本看不见）。这块把「队伍里该画几行、每行什么」算成一张表，
 * 画法交给 Hud。
 *
 * 数据全从快照现算：party 是 SelfNet.party（队友 id，含自己），roster 是
 * 快照里的 players。不进协议、不另存状态。
 */

export interface PartyHpRow {
  id: string
  nickname: string
  /** 血量比例，夹在 0..1；坏读数归 0 */
  ratio: number
  /** 复用 render/hpbar 的 hpColor，和世界血条同一套色 */
  color: number
  dead: boolean
}

/**
 * 队伍血条行。只列队友（把自己排除 —— 自己的血在 HUD 主面板上已经有一条），
 * 按 party 里的 id 顺序；不在场的 id、重复 id 一律跳过。
 *
 * @param maxRows 最多几行。默认 PARTY_MAX-1（除自己外最多三人）；调用方给 0 则一行不画。
 */
export function partyHpRows(
  party: readonly string[],
  roster: readonly {
    id: string; nickname: string; hp: number; maxHp: number; dead: boolean
  }[],
  selfId: string,
  maxRows: number = PARTY_MAX - 1,
): PartyHpRow[] {
  // party 来自快照，坏数据可能给 null / 字符串；非空校验 + 去重
  if (!Array.isArray(party) || !Array.isArray(roster)) return []
  const seen = new Set<string>()
  const byId = new Map<string, { id: string; nickname: string; hp: number; maxHp: number; dead: boolean }>()
  for (const p of roster) {
    if (!p || typeof p.id !== 'string' || byId.has(p.id)) continue
    byId.set(p.id, p)
  }
  const limit = Number.isFinite(maxRows) ? Math.max(0, Math.floor(maxRows)) : PARTY_MAX - 1
  const out: PartyHpRow[] = []
  for (const id of party) {
    if (out.length >= limit) break
    if (typeof id !== 'string' || id === selfId || seen.has(id)) continue
    seen.add(id)
    const p = byId.get(id)
    if (!p) continue
    // maxHp 不是有限正数 = 坏快照条目（活人不可能 0 上限），整行跳过而不是
    // 画一条 0 血条 —— 那会把「数据坏了」读成「队友死了」
    if (!Number.isFinite(p.maxHp) || p.maxHp <= 0) continue
    const maxHp = p.maxHp
    const hp = Number.isFinite(p.hp) ? Math.max(0, p.hp) : 0
    const ratio = Math.min(1, hp / maxHp)
    const dead = p.dead === true || hp <= 0
    out.push({
      id: p.id,
      nickname: typeof p.nickname === 'string' ? p.nickname : '',
      ratio: dead ? 0 : ratio,
      color: hpColor(dead ? 0 : ratio),
      dead,
    })
  }
  return out
}
