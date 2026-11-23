import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import {
  handleDuelRequest, handlePartyAccept, handlePartyInvite, handlePartyLeave,
} from '../server/net'
import { grantExp, killMob } from '../server/combatResolve'
import { spawnAllMobs } from '../server/spawner'
import {
  PARTY_MAX, PARTY_SHARE_RANGE, PARTY_TOTAL_MUL, partyShare,
} from '../shared/party'
import { MOBS } from '../shared/mobs'
import { parseClientMsg } from '../shared/protocol'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup(n = 2) {
  const room = new Room()
  spawnAllMobs(room)
  const anchor = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')!
  const ps = Array.from({ length: n }, (_, i) => {
    const p = newPlayer(`p${i + 1}`, `甲乙丙丁戊己`[i], 'jianshi', room.map)
    room.addPlayer(p, ctx(p.id))
    // 默认都站在**第一只竹叶青身上**，测的是分账而不是跑位。
    // 不能站出生点：分账按队友离击杀点的距离筛（PARTY_SHARE_RANGE），
    // 而刷怪点离中心村可以有一千多 px —— 站在村里等于所有人都被筛掉
    p.x = anchor.x
    p.y = anchor.y
    p.level = 30 // 拉高等级避免升级把 exp 清掉
    return p
  })
  return { room, ps }
}

function noticed(room: Room, part: string): boolean {
  return room.events.some((e) => e.type === 'notice' && e.text.includes(part))
}

describe('partyShare', () => {
  it('一个人时原样给 —— 单人不该因为「没组队」而少拿', () => {
    expect(partyShare(100, 1)).toBe(100)
  })

  it('人越多每人越少、总量越多 —— 这是「组队有收益」的全部意思', () => {
    const solo = partyShare(100, 1)
    const duo = partyShare(100, 2)
    expect(duo).toBeLessThan(solo)
    expect(duo * 2).toBeGreaterThan(solo)
  })

  it('总量按固定倍率放大，不随人数膨胀 —— 膨胀的话满队刷怪会失控', () => {
    for (const n of [2, 3, 4, PARTY_MAX]) {
      expect(partyShare(120, n) * n).toBeCloseTo(120 * PARTY_TOTAL_MUL, 0)
    }
  })

  it('结果是整数 —— 经验带小数会让升级门槛差一点点', () => {
    for (const n of [1, 2, 3, 4, 5]) {
      expect(Number.isInteger(partyShare(37, n))).toBe(true)
    }
  })

  it('没人分时给 0，不要凭空造出一份全款经验', () => {
    expect(partyShare(100, 0)).toBe(0)
    expect(partyShare(100, -2)).toBe(0)
  })

  it('非有限或负的金额、人数不泄漏 NaN 或负经验', () => {
    expect(partyShare(100, NaN)).toBe(0)
    expect(partyShare(NaN, 2)).toBe(0)
    expect(partyShare(Infinity, 2)).toBe(0)
    expect(partyShare(-50, 2)).toBe(0)
  })

  it('金额乘倍率溢出成 Infinity 时退化成 0 —— 不能凭空造出无限经验', () => {
    expect(partyShare(Number.MAX_VALUE, 2)).toBe(0)
  })
})

describe('组队', () => {
  it('邀请 + 接受 = 两个人一队', () => {
    const { room, ps } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    expect(room.partyOf('p1')).toEqual(['p1', 'p2'])
    expect(room.partyOf('p2')).toEqual(['p1', 'p2'])
  })

  it('没被邀请就接受不了 —— 不然任何人都能自己往别人队里塞', () => {
    const { room } = setup()
    handlePartyAccept(room, 'p2')
    expect(room.partyOf('p2')).toEqual(['p2'])
  })

  it('不能邀请自己', () => {
    const { room } = setup()
    handlePartyInvite(room, 'p1', 'p1')
    handlePartyAccept(room, 'p1')
    expect(room.partyOf('p1')).toEqual(['p1'])
  })

  it('死人不能邀请别人组队 —— 和切磋同一条：躺在地上的人不能发起社交', () => {
    const { room, ps } = setup()
    ps[0].dead = true
    handlePartyInvite(room, 'p1', 'p2')
    expect(room.invites.has('p2')).toBe(false)
    handlePartyAccept(room, 'p2')
    expect(room.inParty('p2')).toBe(false)
  })

  it('不能邀请躺在地上的人', () => {
    const { room, ps } = setup()
    ps[1].dead = true
    handlePartyInvite(room, 'p1', 'p2')
    expect(room.invites.has('p2')).toBe(false)
  })

  it('死人不能接受组队邀请', () => {
    const { room, ps } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    ps[1].dead = true
    handlePartyAccept(room, 'p2')
    expect(room.inParty('p2')).toBe(false)
    // 邀请不该被消费掉：复活之后还能接受同一封
    ps[1].dead = false
    handlePartyAccept(room, 'p2')
    expect(room.partyOf('p2')).toEqual(['p1', 'p2'])
  })

  it('邀请一个不存在的人什么都不发生', () => {
    const { room } = setup()
    handlePartyInvite(room, 'p1', '不存在')
    expect(room.partyOf('p1')).toEqual(['p1'])
  })

  it('满员之后再拉人拉不进 —— 上限不卡的话分账的分母会无限大', () => {
    const { room, ps } = setup(PARTY_MAX + 1)
    for (let i = 1; i < PARTY_MAX; i++) {
      handlePartyInvite(room, 'p1', ps[i].id)
      handlePartyAccept(room, ps[i].id)
    }
    expect(room.partyOf('p1')).toHaveLength(PARTY_MAX)
    handlePartyInvite(room, 'p1', ps[PARTY_MAX].id)
    handlePartyAccept(room, ps[PARTY_MAX].id)
    expect(room.partyOf('p1')).toHaveLength(PARTY_MAX)
    expect(noticed(room, '满')).toBe(true)
  })

  it('队伍满员时接受失败不该吞掉邀请 —— 有人退队后同一封还能接受', () => {
    const { room, ps } = setup(PARTY_MAX + 1)
    // 先凑满一支满员队伍
    for (let i = 1; i < PARTY_MAX; i++) {
      handlePartyInvite(room, 'p1', ps[i].id)
      handlePartyAccept(room, ps[i].id)
    }
    expect(room.partyOf('p1')).toHaveLength(PARTY_MAX)

    const last = ps[PARTY_MAX].id
    handlePartyInvite(room, 'p1', last)
    expect(room.invites.get(last)).toBe('p1')
    handlePartyAccept(room, last)
    expect(room.inParty(last)).toBe(false)
    expect(noticed(room, '满')).toBe(true)
    // joinParty 失败时邀请不该被消费掉
    expect(room.invites.get(last)).toBe('p1')

    // 有人退队腾出位置后，同一封邀请还能接着接受
    handlePartyLeave(room, ps[1].id)
    expect(room.partyOf('p1')).toHaveLength(PARTY_MAX - 1)
    handlePartyAccept(room, last)
    expect(room.inParty(last)).toBe(true)
    expect(room.partyOf(last)).toContain('p1')
  })

  it('已经在队里的人拉不进第二支队', () => {
    const { room, ps } = setup(3)
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    handlePartyInvite(room, 'p3', 'p2')
    handlePartyAccept(room, 'p2')
    expect(room.partyOf('p2')).toEqual(['p1', 'p2'])
    expect(room.partyOf('p3')).toEqual(['p3'])
  })

  it('退队之后各走各的', () => {
    const { room } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    handlePartyLeave(room, 'p2')
    expect(room.partyOf('p1')).toEqual(['p1'])
    expect(room.partyOf('p2')).toEqual(['p2'])
  })

  it('最后一个人退掉后队伍不留空壳', () => {
    const { room } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    handlePartyLeave(room, 'p1')
    handlePartyLeave(room, 'p2')
    expect(room.parties.size).toBe(0)
  })

  it('断线的人自动退队 —— 不退的话经验会一直分给一个已经不在的人', () => {
    const { room } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    room.removePlayer('p2')
    expect(room.partyOf('p1')).toEqual(['p1'])
  })
})

describe('断线清理待处理的邀请', () => {
  it('邀请人断线后，指向他的组队邀请一并清掉 —— 留着的话被邀请者会看到幽灵', () => {
    const { room } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    expect(room.invites.get('p2')).toBe('p1')
    room.removePlayer('p1')
    expect(room.invites.has('p2')).toBe(false)
  })

  it('发起切磋的人断线后，指向他的切磋邀请也一并清掉', () => {
    const { room } = setup()
    handleDuelRequest(room, 'p1', 'p2')
    expect(room.duelInvites.get('p2')).toBe('p1')
    room.removePlayer('p1')
    expect(room.duelInvites.has('p2')).toBe(false)
  })
})

describe('经验分账', () => {
  const expOf = (t: 'zhuyeqing') => MOBS[t].exp

  it('组了队一起吃 —— 队友没出手也算，不然远程职业永远抢不到最后一下', () => {
    const { room, ps } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    const m = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')!
    killMob(room, m, 'p1', () => 0.99)
    const each = partyShare(expOf('zhuyeqing'), 2)
    expect(ps[0].exp).toBe(each)
    expect(ps[1].exp).toBe(each)
  })

  it('离得太远的队友不分 —— 一个人在村里挂机、一个人在外面刷，'
    + '挂机那个不该跟着涨', () => {
    const { room, ps } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    ps[1].x += PARTY_SHARE_RANGE + 100
    const m = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')!
    killMob(room, m, 'p1', () => 0.99)
    expect(ps[1].exp).toBe(0)
    // 分母也要跟着变：算作单人，杀怪那个拿全份
    expect(ps[0].exp).toBe(expOf('zhuyeqing'))
  })

  it('**击杀者永远算，不看距离** —— 中毒致死、弹丸飞出去之后跑开，'
    + '都会让击杀者离尸体很远，筛掉他等于「打死了却什么都没拿到」', () => {
    const { room, ps } = setup(1)
    const m = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')!
    ps[0].x = m.x + PARTY_SHARE_RANGE + 500
    ps[0].y = m.y
    killMob(room, m, 'p1', () => 0.99)
    expect(ps[0].exp).toBe(expOf('zhuyeqing'))
  })

  it('死了的队友不分 —— 躺在地上不算参战', () => {
    const { room, ps } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    ps[1].dead = true
    const m = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')!
    killMob(room, m, 'p1', () => 0.99)
    expect(ps[1].exp).toBe(0)
    expect(ps[0].exp).toBe(expOf('zhuyeqing'))
  })

  it('单人杀怪拿到的和以前一样 —— 组队这一轮不能悄悄改掉单人的收益', () => {
    const { room, ps } = setup(1)
    const m = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')!
    killMob(room, m, 'p1', () => 0.99)
    expect(ps[0].exp).toBe(expOf('zhuyeqing'))
  })

  it('悬赏进度只记击杀者 —— 分经验和记悬赏是两件事', () => {
    const { room, ps } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    ps[0].bounty = { id: 'zhuyeqing', killed: 0 }
    ps[1].bounty = { id: 'zhuyeqing', killed: 0 }
    const m = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')!
    killMob(room, m, 'p1', () => 0.99)
    expect(ps[0].bounty!.killed).toBe(1)
    expect(ps[1].bounty!.killed).toBe(0)
  })

  it('grantExp 直给时不分账 —— 悬赏交差的经验是给交差那个人的', () => {
    const { room, ps } = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    grantExp(room, 'p1', 100)
    expect(ps[0].exp).toBe(100)
    expect(ps[1].exp).toBe(0)
  })
})

describe('协议校验', () => {
  const parse = (o: unknown) => parseClientMsg(JSON.stringify(o))

  it('收正常的邀请与接受与退队', () => {
    expect(parse({ t: 'partyInvite', id: 'abc' })).toEqual({ t: 'partyInvite', id: 'abc' })
    expect(parse({ t: 'partyAccept' })).toEqual({ t: 'partyAccept' })
    expect(parse({ t: 'partyLeave' })).toEqual({ t: 'partyLeave' })
  })

  it('id 不是字符串或超长一律拒', () => {
    expect(parse({ t: 'partyInvite', id: 7 })).toBeNull()
    expect(parse({ t: 'partyInvite', id: '' })).toBeNull()
    expect(parse({ t: 'partyInvite', id: 'x'.repeat(65) })).toBeNull()
  })
})
