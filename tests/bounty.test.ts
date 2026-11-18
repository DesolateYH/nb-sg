import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleBountyClaim, handleBountyTake } from '../server/net'
import { spawnAllMobs } from '../server/spawner'
import { killMob } from '../server/combatResolve'
import { GATHER_NODES } from '../shared/gather'
import type { BountyDef, BountyId } from '../shared/bounty'
import {
  BOUNTIES, bountyCountsItem, bountyCountsMob, bountyDone, bountyOf, bountyTargetName,
  bountyUnit, isBountyId,
} from '../shared/bounty'
import { BOARD, NPC_RANGE, nearNpc } from '../shared/npc'
import { MOBS } from '../shared/mobs'
import { ITEMS } from '../shared/items'
import { BAJUN_EAST, blocked } from '../shared/map'
import { PLAYER_R } from '../shared/constants'
import { parseClientMsg } from '../shared/protocol'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/** 默认站在悬赏牌前，测的是接与领而不是走过去 */
function setup(level = 10) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  spawnAllMobs(room)
  p.x = BOARD.x
  p.y = BOARD.y
  p.level = level
  return { room, p }
}

function noticed(room: Room, part: string): boolean {
  return room.events.some((e) => e.type === 'notice' && e.text.includes(part))
}

/** 杀掉 n 只指定种类的怪，killer 记在 p 名下 */
function killN(room: Room, playerId: string, type: string, n: number): void {
  const mobs = [...room.mobs.values()].filter((m) => m.type === type)
  for (let i = 0; i < n; i++) {
    const m = mobs[i % mobs.length]
    m.dead = false
    killMob(room, m, playerId, () => 0.99)
  }
}

describe('悬赏表', () => {
  const list = Object.values(BOUNTIES)
  /** 打怪那几张。等级 / 赏金的递增关系只在同一类里成立 */
  const mobList = list.filter((b): b is Extract<BountyDef, { kind: 'mob' }> => b.kind === 'mob')
  const itemList = list.filter((b): b is Extract<BountyDef, { kind: 'item' }> => b.kind === 'item')

  it('每种怪各有一张 —— 少一种的话那种怪就永远没有理由去打', () => {
    for (const t of Object.keys(MOBS)) {
      expect(mobList.some((b) => b.mob === t), t).toBe(true)
    }
  })

  it('每种采集物各有一张 —— 采集与任务之间原来没有任何连接', () => {
    for (const item of new Set(GATHER_NODES.map((n) => n.item))) {
      expect(itemList.some((b) => b.item === item), item).toBe(true)
    }
  })

  /**
   * 采集类要的份数**比打怪那几张多**：采一处不用打架、不用等 CD，
   * 一趟能连收好几处，所以数量给多一档才配得上同一份赏钱。
   */
  it('采集类要得多、赏得少 —— 采集没有风险', () => {
    expect(Math.min(...itemList.map((b) => b.need)))
      .toBeGreaterThan(Math.max(...mobList.map((b) => b.need)))
    for (const it of itemList) {
      // 同一个等级门槛上，采集那张的赏钱要低于打怪那张
      const peer = mobList.find((m) => m.level === it.level)
      if (peer) expect(it.wuzhu, `${it.title} vs ${peer.title}`).toBeLessThan(peer.wuzhu)
    }
  })

  it('要求的只数都是正整数', () => {
    for (const b of list) {
      expect(Number.isInteger(b.need)).toBe(true)
      expect(b.need).toBeGreaterThan(0)
    }
  })

  it('越难的怪赏得越多 —— 反过来的话高级悬赏没人接', () => {
    const sorted = [...mobList].sort((a, b) => MOBS[a.mob].level - MOBS[b.mob].level)
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].wuzhu).toBeGreaterThan(sorted[i - 1].wuzhu)
      expect(sorted[i].exp).toBeGreaterThan(sorted[i - 1].exp)
    }
  })

  it('赏金压得住一趟的期望收益，但不压过它 —— 悬赏是「顺手多拿一份」，'
    + '不是「只做悬赏就够了」', () => {
    for (const b of mobList) {
      // 一只怪保底掉的五铢下限 × 只数，就是不接悬赏也能拿到的那份
      const floor = (MOBS[b.mob].drops.find((d) => d.itemId === 'wuzhu')?.min ?? 0) * b.need
      expect(b.wuzhu).toBeGreaterThan(floor * 0.5)
      expect(b.wuzhu).toBeLessThan(floor * 3)
    }
  })

  it('打怪那几张的等级门槛跟着怪的等级走', () => {
    for (const b of mobList) expect(b.level).toBeGreaterThanOrEqual(MOBS[b.mob].level)
  })

  /**
   * 采集类的门槛跟着**那一带**走：竹林 1 级、溪谷 3 级、古迹 5 级、
   * 乱石岗 8 级 —— 和同带那张打怪悬赏的门槛一致。
   * 门槛比那一带的怪低的话，玩家会接一张自己走不到的悬赏。
   */
  it('采集那几张的门槛不低于同带打怪那张', () => {
    const byRing: Record<string, number> = {
      zhusun: 1, lugen: 3, canyu: 5, chitiekuang: 8,
    }
    for (const b of itemList) expect(b.level, b.title).toBe(byRing[b.item])
  })

  it('isBountyId 只认表里那几个 —— id 来自客户端，是不受信任的输入', () => {
    expect(isBountyId('zhuyeqing')).toBe(true)
    expect(isBountyId('__proto__')).toBe(false)
    expect(isBountyId(42)).toBe(false)
  })
})

describe('悬赏纯函数', () => {
  const mobDef = bountyOf('zhuyeqing')! as Extract<BountyDef, { kind: 'mob' }>
  const itemDef = bountyOf('zhusun')! as Extract<BountyDef, { kind: 'item' }>

  it('bountyOf 认表里那几个，原型链上的名字一律返回 null —— '
    + 'BOUNTIES 是普通对象，toString / __proto__ 取出来都是真值', () => {
    expect(bountyOf('zhuyeqing')).toBe(BOUNTIES.zhuyeqing)
    expect(bountyOf('zhusun')).toBe(BOUNTIES.zhusun)
    expect(bountyOf('toString' as BountyId)).toBeNull()
    expect(bountyOf('__proto__' as BountyId)).toBeNull()
    expect(bountyOf(['zhuyeqing'] as any)).toBeNull()
    expect(bountyOf({ toString: () => 'zhuyeqing' } as any)).toBeNull()
  })

  it('bountyDone —— 打够 need 才算完成，差一个都不算', () => {
    expect(bountyDone({ id: 'zhuyeqing', killed: mobDef.need })).toBe(true)
    expect(bountyDone({ id: 'zhuyeqing', killed: mobDef.need - 1 })).toBe(false)
    expect(bountyDone({ id: 'zhuyeqing', killed: mobDef.need + 1 })).toBe(true)
  })

  it('bountyDone 拒绝伪造进度 —— 字符串强制转换、NaN、无穷、小数、空对象都不算够', () => {
    expect(bountyDone({ id: 'zhuyeqing', killed: '5' as unknown as number })).toBe(false)
    expect(bountyDone({ id: 'zhuyeqing', killed: NaN })).toBe(false)
    expect(bountyDone({ id: 'zhuyeqing', killed: Infinity })).toBe(false)
    expect(bountyDone({ id: 'zhuyeqing', killed: 4.5 })).toBe(false)
    expect(bountyDone({ id: 'zhuyeqing', killed: -1 })).toBe(false)
    expect(bountyDone({ id: 'zhuyeqing', killed: undefined as unknown as number })).toBe(false)
    expect(bountyDone(null as unknown as Parameters<typeof bountyDone>[0])).toBe(false)
    expect(bountyDone({ id: 'no_such_bounty' as Parameters<typeof bountyDone>[0]['id'], killed: 99 })).toBe(false)
  })

  it('bountyTargetName —— 打怪类取怪名，采集类取物品名', () => {
    expect(bountyTargetName(mobDef)).toBe(MOBS[mobDef.mob].name)
    expect(bountyTargetName(itemDef)).toBe(ITEMS[itemDef.item].name)
  })

  it('bountyTargetName 的原型链键算未知目标 —— 不能把 Object.prototype.toString.name 当怪名', () => {
    for (const key of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      const badMob = { kind: 'mob', id: 'x', mob: key } as unknown as BountyDef
      const badItem = { kind: 'item', id: 'x', item: key } as unknown as BountyDef
      expect(bountyTargetName(badMob), `mob ${key}`).toBe('')
      expect(bountyTargetName(badItem), `item ${key}`).toBe('')
    }
  })

  it('bountyCountsMob —— 只认同一种怪，采集类悬赏永远不算', () => {
    expect(bountyCountsMob(mobDef, mobDef.mob)).toBe(true)
    expect(bountyCountsMob(mobDef, 'xiaomihou')).toBe(false)
    expect(bountyCountsMob(itemDef, mobDef.mob)).toBe(false)
  })

  it('bountyCountsItem —— 只认同一样东西，打怪类悬赏永远不算', () => {
    expect(bountyCountsItem(itemDef, itemDef.item)).toBe(true)
    expect(bountyCountsItem(itemDef, 'lugen')).toBe(false)
    expect(bountyCountsItem(mobDef, itemDef.item)).toBe(false)
  })

  it('bountyUnit —— 打怪用「只」，采集用「份」', () => {
    expect(bountyUnit(mobDef)).toBe('只')
    expect(bountyUnit(itemDef)).toBe('份')
  })

  it('损坏的 def 不抛 —— 未知类别、未知目标、空对象都给空结果', () => {
    const weird = { kind: 'weird', id: 'x' } as unknown as BountyDef
    expect(bountyTargetName(weird)).toBe('')
    expect(bountyUnit(weird)).toBe('')
    expect(bountyCountsMob(weird, 'zhuyeqing')).toBe(false)
    expect(bountyCountsItem(weird, 'zhusun')).toBe(false)
    const badMob = { kind: 'mob', id: 'x', mob: 'nope' } as unknown as BountyDef
    const badItem = { kind: 'item', id: 'x', item: 'nope' } as unknown as BountyDef
    expect(() => bountyTargetName(badMob)).not.toThrow()
    expect(() => bountyTargetName(badItem)).not.toThrow()
    expect(bountyTargetName(badMob)).toBe('')
    expect(bountyTargetName(badItem)).toBe('')
    expect(bountyTargetName(null as unknown as BountyDef)).toBe('')
    expect(bountyUnit(null as unknown as BountyDef)).toBe('')
    expect(bountyCountsMob(null as unknown as BountyDef, 'zhuyeqing')).toBe(false)
    expect(bountyCountsItem(null as unknown as BountyDef, 'zhusun')).toBe(false)
  })
})

describe('悬赏牌立的地方', () => {
  it('不在障碍里', () => {
    expect(blocked(BAJUN_EAST, BOARD.x, BOARD.y, PLAYER_R)).toBe(false)
  })

  it('在中心村里，但不盖住出生点 —— 盖住的话一复活就自动开着悬赏页', () => {
    const d = Math.hypot(BOARD.x - BAJUN_EAST.spawnX, BOARD.y - BAJUN_EAST.spawnY)
    expect(d).toBeLessThan(220)
    expect(nearNpc(BOARD, BAJUN_EAST.spawnX, BAJUN_EAST.spawnY)).toBe(false)
  })
})

describe('接悬赏', () => {
  it('接下来之后记在身上，进度从 0 起', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    expect(p.bounty).toEqual({ id: 'zhuyeqing', killed: 0 })
  })

  it('等级不够接不了', () => {
    const { room, p } = setup(1)
    handleBountyTake(room, 'p1', 'hongdiao')
    expect(p.bounty).toBeNull()
    expect(noticed(room, '级')).toBe(true)
  })

  it('手上有一张就不能再接 —— 两张同时进行的话进度要分别记，'
    + '而「打到第几只了」这一条正是玩家最容易看错的', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    handleBountyTake(room, 'p1', 'hongdiao')
    expect(p.bounty!.id).toBe('zhuyeqing')
    expect(noticed(room, '已有')).toBe(true)
  })

  it('离得远接不了', () => {
    const { room, p } = setup()
    p.x = BOARD.x + NPC_RANGE + 50
    handleBountyTake(room, 'p1', 'zhuyeqing')
    expect(p.bounty).toBeNull()
    expect(noticed(room, '太远')).toBe(true)
  })
})

describe('打怪记进度', () => {
  it('打对种类才算', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    killN(room, 'p1', 'zhuyeqing', 2)
    expect(p.bounty!.killed).toBe(2)
    killN(room, 'p1', 'xiaomihou', 3)
    expect(p.bounty!.killed).toBe(2)
  })

  it('别人打的不算 —— 站着看别人刷不该有进度', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    killN(room, 'p2', 'zhuyeqing', 3)
    expect(p.bounty!.killed).toBe(0)
  })

  it('打够了就不再往上涨 —— 涨上去的话领赏时那个数读起来像还差很多', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    killN(room, 'p1', 'zhuyeqing', bountyOf('zhuyeqing')!.need + 5)
    expect(p.bounty!.killed).toBe(bountyOf('zhuyeqing')!.need)
  })

  it('没接悬赏时打怪什么都不记', () => {
    const { room, p } = setup()
    killN(room, 'p1', 'zhuyeqing', 3)
    expect(p.bounty).toBeNull()
  })
})

describe('领赏', () => {
  it('打够了才给，给完清空、可以再接', () => {
    const { room, p } = setup()
    const b = bountyOf('zhuyeqing')!
    handleBountyTake(room, 'p1', 'zhuyeqing')
    killN(room, 'p1', 'zhuyeqing', b.need)
    const wuzhu = p.wuzhu
    const exp = p.exp
    handleBountyClaim(room, 'p1')
    expect(p.wuzhu).toBe(wuzhu + b.wuzhu)
    expect(p.exp).toBe(exp + b.exp)
    expect(p.bounty).toBeNull()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    expect(p.bounty!.id).toBe('zhuyeqing')
  })

  it('没打够不给，也不清空', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    killN(room, 'p1', 'zhuyeqing', 1)
    handleBountyClaim(room, 'p1')
    expect(p.wuzhu).toBe(0)
    expect(p.bounty).not.toBeNull()
    expect(noticed(room, '还差')).toBe(true)
  })

  it('手上没悬赏时领不了', () => {
    const { room, p } = setup()
    handleBountyClaim(room, 'p1')
    expect(p.wuzhu).toBe(0)
  })

  it('离得远领不了 —— 悬赏是「回去交差」，不能在原地领', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    killN(room, 'p1', 'zhuyeqing', bountyOf('zhuyeqing')!.need)
    p.y = BOARD.y + NPC_RANGE + 50
    handleBountyClaim(room, 'p1')
    expect(p.wuzhu).toBe(0)
    expect(p.bounty).not.toBeNull()
  })
})

describe('协议校验', () => {
  const parse = (o: unknown) => parseClientMsg(JSON.stringify(o))

  it('收正常的接单', () => {
    expect(parse({ t: 'bountyTake', id: 'hongdiao' }))
      .toEqual({ t: 'bountyTake', id: 'hongdiao' })
  })

  it('不认识的悬赏名一律拒', () => {
    expect(parse({ t: 'bountyTake', id: '__proto__' })).toBeNull()
    expect(parse({ t: 'bountyTake', id: 7 })).toBeNull()
  })

  it('领赏不带参数', () => {
    expect(parse({ t: 'bountyClaim' })).toEqual({ t: 'bountyClaim' })
  })
})
