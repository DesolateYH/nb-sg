import { dungeonOf, type DungeonId } from './dungeon'
import { PARTY_MAX } from './party'

/**
 * 副本组队进入校验。
 *
 * 队伍本身（shared/party）只管「打怪怎么分账」，不管「谁能进哪张副本」。
 * 副本有入口等级、有上限人数，还需要一个队长作为进本的发起人 —— 这份
 * 校验把这些前置条件集中在一处，UI 能拿它画「还差一级 / 人太多」的提示，
 * 服务端进本前用同一函数拦一次，两边判定不会漂移。
 *
 * 纯函数、无副作用：members 是调用方给的快照（id + 等级），这里不读连接
 * 状态。真进本要拿在线玩家与队长发协议，那是 tier 4（见 DEFERRED.md）。
 *
 * ⚠ 门槛 / 人数 demo 自创。官方数值只认 qq-sanguo-official-data.md。
 */
export interface DungeonPartyMember {
  level: number
}

export interface PartyCheck {
  ok: boolean
  /** 拒绝理由（可直接给玩家看）；ok 时为空串 */
  reason: string
}

const no = (reason: string): PartyCheck => ({ ok: false, reason })

export function validateDungeonParty(
  id: DungeonId,
  members: DungeonPartyMember[] | null,
  leaderIndex: number,
): PartyCheck {
  const def = dungeonOf(id)
  if (def === null) return no('未知副本')
  if (!Array.isArray(members)) return no('队伍无效')
  if (members.length < 1 || members.length > PARTY_MAX) {
    return no(`队伍人数需 1~${PARTY_MAX} 人`)
  }
  if (!Number.isInteger(leaderIndex) || leaderIndex < 0 || leaderIndex >= members.length) {
    return no('队长不在队伍里')
  }
  for (const m of members) {
    // 成员可能是存档 / 客户端拼出来的半张表：缺 level、null、NaN、负数都
    // 不算达标。理由里带上具体等级（9 级那行要能一眼看出是谁拖后腿）。
    const level = m ? m.level : NaN
    if (!Number.isFinite(level) || !Number.isInteger(level) || level < def.entryLevel) {
      return no(`需要 ${def.entryLevel} 级，队伍里有 ${String(level)} 级的成员`)
    }
  }
  return { ok: true, reason: '' }
}

/** 副本页那行组队提示。坏副本给空串，不画半条信息 */
export function dungeonPartyHint(id: DungeonId): string {
  const def = dungeonOf(id)
  if (def === null) return ''
  return `${def.name} · 入口 Lv.${def.entryLevel} · 1~${PARTY_MAX} 人`
}
