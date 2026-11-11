import { describe, it, expect } from 'vitest'
import {
  ACHIEVEMENTS, achieveCount, achieved, achievedIds, type AchieveInput,
} from '../shared/achievement'
import { WAYSTATIONS } from '../shared/waystation'
import { emptyStats } from '../shared/stats'
import { Room, newPlayer } from '../server/room'
import { buildSelf, buildWorld } from '../server/loop'
import { killMob, resolveMobAttack } from '../server/combatResolve'
import { spawnAllMobs } from '../server/spawner'
import { handleBountyClaim, handleBountyTake } from '../server/net'
import { BOARD } from '../shared/npc'
import { bountyOf } from '../shared/bounty'

const base = (over: Partial<AchieveInput> = {}): AchieveInput => ({
  level: 1, stats: emptyStats(), visited: ['cun'], ...over,
})

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, {
    id: p.id, token: p.id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  })
  p.level = 30
  spawnAllMobs(room)
  return { room, p }
}

/** 读取快照中菜单、成就提示所需的三项数据：等级、战绩与踏勘记录。 */
function snapshotInput(room: Room, id: string): AchieveInput {
  const me = buildWorld(room).players.find((p) => p.id === id)!
  const self = buildSelf(room, id)
  return { level: me.level, stats: self.stats, visited: self.visited }
}

describe('真实结算后的成就', () => {
  it.each([
    { kills: 49, elites: 0, elite: true, unlocked: ['kill50', 'elite1'] },
    { kills: 99, elites: 1, elite: false, unlocked: ['noDeath'] },
    { kills: 199, elites: 9, elite: true, unlocked: ['kill200', 'elite10'] },
  ])('$kills 杀、$elites 精英后再击杀一只，快照立即跨过对应门槛', (seed) => {
    const { room, p } = setup()
    // 正常累积进度停在门槛前一笔，最后一笔由真实击杀结算产生。
    p.stats = { ...emptyStats(), kills: seed.kills, elites: seed.elites }
    const before = achievedIds(snapshotInput(room, p.id))
    const m = [...room.mobs.values()].find((mob) => mob.elite === seed.elite)!
    killMob(room, m, p.id, () => 0.99)

    const after = snapshotInput(room, p.id)
    expect(after.stats).toEqual({
      kills: seed.kills + 1, elites: seed.elites + Number(seed.elite), deaths: 0, bounties: 0,
    })
    expect(achievedIds(after).filter((id) => !before.includes(id))).toEqual(seed.unlocked)
    expect(achieveCount(after).got).toBe(before.length + seed.unlocked.length)
  })

  it('第 5 张悬赏打够时仍未解锁，实际交差后才获得跑腿且重复交差不重复记账', () => {
    const { room, p } = setup()
    p.stats.bounties = 4
    const before = achievedIds(snapshotInput(room, p.id))
    const def = bountyOf('zhuyeqing')!
    p.x = BOARD.x
    p.y = BOARD.y
    handleBountyTake(room, p.id, def.id)
    const mobs = [...room.mobs.values()].filter((m) => m.type === 'zhuyeqing' && !m.elite)
    for (const m of mobs.slice(0, def.need)) killMob(room, m, p.id, () => 0.99)

    const completed = snapshotInput(room, p.id)
    expect(buildSelf(room, p.id).bounty).toEqual({ id: def.id, killed: def.need })
    expect(completed.stats.bounties).toBe(4)
    expect(achievedIds(completed)).toEqual(before)

    handleBountyClaim(room, p.id)
    const claimed = snapshotInput(room, p.id)
    expect(claimed.stats.bounties).toBe(5)
    expect(achievedIds(claimed).filter((id) => !before.includes(id))).toEqual(['bounty5'])
    expect(achieveCount(claimed).got).toBe(before.length + 1)
    handleBountyClaim(room, p.id)
    expect(snapshotInput(room, p.id).stats.bounties).toBe(5)
    expect(achievedIds(snapshotInput(room, p.id))).toEqual(achievedIds(claimed))
  })

  it('真实阵亡只让未尝一败失效，等级、击杀、精英、悬赏和探索成就继续保留', () => {
    const { room, p } = setup()
    p.stats = { kills: 200, elites: 10, deaths: 0, bounties: 5 }
    p.visited = WAYSTATIONS.map((w) => w.id)
    const before = achievedIds(snapshotInput(room, p.id))
    expect(before).toEqual(ACHIEVEMENTS.map((a) => a.id))

    const m = [...room.mobs.values()].find((mob) => !mob.elite)!
    p.x = m.x
    p.y = m.y
    p.hp = 1
    resolveMobAttack(room, m)

    const after = snapshotInput(room, p.id)
    expect(p.dead).toBe(true)
    expect(after.stats).toEqual({ kills: 200, elites: 10, deaths: 1, bounties: 5 })
    expect(achievedIds(after)).toEqual(before.filter((id) => id !== 'noDeath'))
    expect(achieveCount(after)).toEqual({ got: before.length - 1, all: before.length })
    expect(ACHIEVEMENTS.find((a) => a.id === 'noDeath')!.progress(after)).toEqual({ got: 0, need: 100 })
  })
})

describe('成就表', () => {
  it('id 不重名、名字也不重名', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length)
    expect(new Set(ACHIEVEMENTS.map((a) => a.name)).size).toBe(ACHIEVEMENTS.length)
  })

  it('每一条的说明里都写死了数字 —— 「打很多怪」不是一个目标', () => {
    for (const a of ACHIEVEMENTS) {
      expect(/\d/.test(a.desc), `${a.name}: ${a.desc}`).toBe(true)
    }
  })

  it('目标都是正数，进度不会是负的', () => {
    const v = base({ level: 30, stats: { kills: 999, elites: 99, deaths: 9, bounties: 99 } })
    for (const a of ACHIEVEMENTS) {
      for (const inp of [base(), v]) {
        const p = a.progress(inp)
        expect(p.need, a.name).toBeGreaterThan(0)
        expect(p.got, a.name).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('开局一条都没有', () => {
    expect(achievedIds(base())).toEqual([])
    expect(achieveCount(base())).toEqual({ got: 0, all: ACHIEVEMENTS.length })
  })

  it('满配时全部拿到', () => {
    const v = base({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: WAYSTATIONS.map((w) => w.id),
    })
    expect(achieveCount(v).got).toBe(ACHIEVEMENTS.length)
  })

  it('等级三条按门槛依次解锁', () => {
    expect(achievedIds(base({ level: 5 }))).toEqual(['lv5'])
    expect(achievedIds(base({ level: 15 }))).toEqual(['lv5', 'lv15'])
    expect(achievedIds(base({ level: 25 }))).toEqual(['lv5', 'lv15', 'lv25'])
  })

  it('走遍巴郡要九座全到 —— 差一座都不算', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    const one = ACHIEVEMENTS.find((a) => a.id === 'visitAll')!
    expect(achieved(one, base({ visited: all.slice(0, all.length - 1) }))).toBe(false)
    expect(achieved(one, base({ visited: all }))).toBe(true)
  })

  /**
   * 客户端顶部的 visitedCount 是对着 WAYSTATIONS 数的，成就也必须用同一条判据。
   * 直接数 v.visited.length 会把重复 id 与未知 id 都算成驿站。
   */
  it('重复的同一个驿站不凑数', () => {
    const visit5 = ACHIEVEMENTS.find((a) => a.id === 'visit5')!
    const v = base({ visited: ['cun', 'cun', 'cun', 'cun', 'cun'] })
    expect(visit5.progress(v).got).toBe(1)
    expect(achieved(visit5, v)).toBe(false)
  })

  it('未知 id 不凑数 —— 与客户端 visitedCount 同一条判据', () => {
    const visit5 = ACHIEVEMENTS.find((a) => a.id === 'visit5')!
    const v = base({ visited: ['cun', 'nope1', 'nope2', 'nope3', 'nope4'] })
    expect(visit5.progress(v).got).toBe(1)
    expect(achieved(visit5, v)).toBe(false)
  })

  it('九座真驿站仍然算走遍', () => {
    const visitAll = ACHIEVEMENTS.find((a) => a.id === 'visitAll')!
    expect(achieved(visitAll, base({ visited: WAYSTATIONS.map((w) => w.id) }))).toBe(true)
  })

  it('visited 不是数组时按踏勘过零座算，不抛', () => {
    const visit5 = ACHIEVEMENTS.find((a) => a.id === 'visit5')!
    for (const bad of [null, undefined, 'cun', 42]) {
      const v = base({ visited: bad as unknown as AchieveInput['visited'] })
      expect(visit5.progress(v).got).toBe(0)
      expect(() => achievedIds(v)).not.toThrow()
    }
  })

  /**
   * 唯一一条会掉回去的：死一次就归零。别的都是单调增的，
   * 这一条是故意的例外 —— 它要表达的正是「一次都没死」。
   */
  it('未尝一败：死过一次就掉回零，哪怕击杀再多', () => {
    const a = ACHIEVEMENTS.find((x) => x.id === 'noDeath')!
    expect(achieved(a, base({ stats: { kills: 100, elites: 0, deaths: 0, bounties: 0 } }))).toBe(true)
    expect(a.progress(base({ stats: { kills: 500, elites: 0, deaths: 1, bounties: 0 } })).got).toBe(0)
  })

  it('achievedIds 的顺序跟着表走，不随输入变', () => {
    const v = base({ level: 25, stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 } })
    const order = ACHIEVEMENTS.map((a) => a.id).filter((id) => achievedIds(v).includes(id))
    expect(achievedIds(v)).toEqual(order)
  })

  it('污染输入不造出假进度 —— NaN / 无穷 / 负数一律归零，小数按整数截', () => {
    const lv5 = ACHIEVEMENTS.find((a) => a.id === 'lv5')!
    expect(lv5.progress(base({ level: NaN })).got).toBe(0)
    expect(lv5.progress(base({ level: -5 })).got).toBe(0)
    expect(lv5.progress(base({ level: Infinity })).got).toBe(0)
    expect(lv5.progress(base({ level: 4.9 })).got).toBe(4)
    const k = ACHIEVEMENTS.find((a) => a.id === 'kill50')!
    expect(k.progress(base({ stats: { kills: NaN, elites: 0, deaths: 0, bounties: 0 } })).got).toBe(0)
    expect(k.progress(base({ stats: { kills: -3, elites: 0, deaths: 0, bounties: 0 } })).got).toBe(0)
    expect(achieved(lv5, base({ level: Infinity }))).toBe(false)
    expect(achievedIds(base({ level: NaN, stats: { kills: Infinity, elites: Infinity, deaths: 0, bounties: Infinity } }))).toEqual([])
  })

  it('是纯函数：同样的输入两次结果相同', () => {
    const v = base({ level: 12, stats: { kills: 60, elites: 2, deaths: 1, bounties: 3 } })
    expect(achievedIds(v)).toEqual(achievedIds(v))
  })

  it('非法 AchieveInput 不抛错、不造出假达成', () => {
    // 旧代码：v.stats 为 undefined 时 a.progress(v) 读 v.stats.kills 直接抛 TypeError。
    expect(() => achieved(ACHIEVEMENTS[0], null as any)).not.toThrow()
    expect(achieved(ACHIEVEMENTS[0], null as any)).toBe(false)
    expect(achieved(ACHIEVEMENTS[0], {} as any)).toBe(false)
    expect(achievedIds(null as any)).toEqual([])
    expect(achievedIds({} as any)).toEqual([])
    expect(achieveCount(null as any)).toEqual({ got: 0, all: ACHIEVEMENTS.length })
  })
})
