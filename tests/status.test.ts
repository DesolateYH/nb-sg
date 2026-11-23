import { describe, it, expect } from 'vitest'
import { SIM_DT } from '../shared/constants'
import {
  STATUSES, STATUS_SCALE, actionBlockedOf, applyStatus, cloneStatuses,
  knownStatuses, moveMulOf, scaleOfficial, tickStatuses, type StatusDef, type StatusId,
  type StatusInstance, type StatusTick,
} from '../shared/status'

/** 跑 seconds 秒，每步 SIM_DT，返回全部跳 */
function run(list: StatusInstance[], seconds: number): StatusTick[] {
  const all: StatusTick[] = []
  const steps = Math.round(seconds / SIM_DT)
  for (let i = 0; i < steps; i++) all.push(...tickStatuses(list, SIM_DT))
  return all
}

describe('缩放系数 K', () => {
  it('K = 4，而且它能反解出仓库里已有的那次官方换算', () => {
    // 真元入体官方「每 3 秒回复 70 点」，shared/classes.ts 里写的是 18。
    // 70 ÷ 4 = 17.5 → round → 18。这一条是 K 的可审计凭证。
    expect(STATUS_SCALE).toBe(4)
    expect(scaleOfficial(70)).toBe(18)
  })

  it('炽炎袭的追魂 = 官方 20 ÷ K', () => {
    expect(scaleOfficial(20)).toBe(5)
  })

  it('非有限输入不当 NaN 漏进伤害 —— 坏的官方值按 0 处理', () => {
    expect(scaleOfficial(NaN)).toBe(0)
    expect(scaleOfficial(Infinity)).toBe(0)
    expect(scaleOfficial(-Infinity)).toBe(0)
  })
})

describe('状态目录', () => {
  it('每种状态都有名字、字形、颜色', () => {
    for (const [id, def] of Object.entries(STATUSES)) {
      expect(def.name.length, id).toBeGreaterThan(0)
      expect(def.glyph.length, id).toBe(1)
      expect(def.color, id).toBeGreaterThan(0)
    }
  })

  it('dot 与 regen 必须有 interval，其余不能有', () => {
    for (const [id, def] of Object.entries(STATUSES)) {
      const needs = def.effect === 'dot' || def.effect === 'regen'
      expect(def.interval !== undefined, id).toBe(needs)
    }
  })

  it('有益状态包含再生、疾影、玄盾、唤灵之盾、轻灵、破邪、反伤、免疫、增效、抗性、嘲讽与灵韵', () => {
    const benign = Object.entries(STATUSES).filter(([, d]) => !d.harmful).map(([k]) => k)
    expect(benign).toEqual([
      'zaisheng', 'jiying', 'xiandun', 'huanlingzhi', 'qingling', 'poxie',
      'fanshang', 'mianyi', 'zhiliao', 'kangxing', 'chaofeng', 'linyun',
    ])
  })
})

describe('applyStatus', () => {
  it('首次施加进列表', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'hunmi', 2)
    expect(list).toEqual([{ id: 'hunmi', remain: 2, mag: 0, acc: 0, stacks: 1 }])
  })

  it('同名重复施加是刷新，不新增实例', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    applyStatus(list, 'zhuihun', 9, 5)
    expect(list.length).toBe(1)
  })

  it('刷新取新的 mag —— 强度由最近一次命中决定', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    applyStatus(list, 'zhuihun', 3, 38)
    expect(list[0].mag).toBe(38)
  })

  it('刷新时 remain 只延长不缩短', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    applyStatus(list, 'zhuihun', 3, 38)   // 新的更强但更短
    expect(list[0].remain).toBe(9)
    applyStatus(list, 'zhuihun', 20, 5)   // 新的更弱但更长
    expect(list[0].remain).toBe(20)
  })

  it('临近跳点刷新只更新强度与时长，不推迟已经累计的下一跳', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    expect(tickStatuses(list, 2.5)).toEqual([])

    applyStatus(list, 'zhuihun', 9, 38)
    expect(list).toHaveLength(1)
    expect(list[0].remain).toBe(9)
    expect(tickStatuses(list, 0.5)).toEqual([
      { id: 'zhuihun', effect: 'dot', amount: 38 },
    ])
  })

  it('移速状态漏传 mag 时按 1 算 —— 不能把人钉在原地', () => {
    // 原来的默认值是 0，而 moveMulOf 把任何 < 1 的 mag 都当减速，
    // 于是漏传 mag 的减速状态把移速乘成 0，人物再也动不了。
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 2)
    expect(moveMulOf(list)).toBe(1)
  })

  it('DoT 漏传 mag 时仍然是 0 —— 另一条默认值不变', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 3)
    const ticks = tickStatuses(list, 3)
    expect(ticks).toHaveLength(1)
    expect(ticks[0].amount).toBe(0)
  })

  it('未知 id 直接忽略而不是抛错——快照/配置打错字不应把整个 tick 崩掉', () => {
    const list: StatusInstance[] = []
    expect(() =>
      applyStatus(list, 'no-such-status' as StatusId, 5, 5),
    ).not.toThrow()
    expect(list).toEqual([])
  })

  it('非正或非有限 duration 一律不挂——NaN remain 会永不掉，Infinity 是永久状态', () => {
    for (const duration of [0, -1, NaN, Infinity, -Infinity]) {
      const list: StatusInstance[] = []
      applyStatus(list, 'zhongdu', duration, 3)
      expect(list, `duration=${duration}`).toEqual([])
    }
  })

  it('mag 非有限时回落到按 effect 的缺省，而不是把 NaN 写入实例', () => {
    const slow: StatusInstance[] = []
    applyStatus(slow, 'jiansu', 2, NaN)
    expect(slow[0].mag).toBe(1)
    expect(moveMulOf(slow)).toBe(1)

    const dot: StatusInstance[] = []
    applyStatus(dot, 'zhongdu', 3, NaN)
    expect(dot[0].mag).toBe(0)
    expect(tickStatuses(dot, 3)[0].amount).toBe(0)
  })

  it('负 mag 归零——负 DoT 会把伤害变成回血，负 moveMul 会把 budget 拉成负数', () => {
    const dot: StatusInstance[] = []
    applyStatus(dot, 'zhongdu', 3, -5)
    expect(dot[0].mag).toBe(0)
    expect(tickStatuses(dot, 3)[0].amount).toBe(0)

    const slow: StatusInstance[] = []
    applyStatus(slow, 'jiansu', 2, -0.5)
    expect(slow[0].mag).toBe(0)
    expect(moveMulOf(slow)).toBe(0)
  })

  it('刷新时残缺的 remain/stacks 先修复——NaN 会让 Math.max 永远 NaN 导致永生或 NaN 层数', () => {
    const list: StatusInstance[] = [
      { id: 'zhongdu', remain: NaN, mag: 3, acc: 0, stacks: NaN },
    ]
    applyStatus(list, 'zhongdu', 5, 4)
    expect(Number.isFinite(list[0].remain)).toBe(true)
    expect(list[0].remain).toBe(5)
    expect(Number.isFinite(list[0].stacks)).toBe(true)
    expect(list[0].stacks).toBe(1)
  })
})

describe('tickStatuses', () => {
  it('remain 按 dt 递减，到期移除', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'hunmi', 2)
    run(list, 1)
    expect(list.length).toBe(1)
    expect(list[0].remain).toBeCloseTo(1, 5)
    run(list, 1)
    expect(list.length).toBe(0)
  })

  it('12 秒 / 间隔 3 秒的再生，按 SIM_DT 步进要恰好跳 4 次', () => {
    // 这一条是 shared/status.ts 里 EPS 容差与「先跳后到期」的凭证。
    // 用秒累加而不做容差的话，第 4 跳会被 1e-14 的浮点余量吃掉
    // （server/room.ts 那条注释记的就是这个坑）。
    const list: StatusInstance[] = []
    applyStatus(list, 'zaisheng', 12, 18)
    const ticks = run(list, 12)
    expect(ticks.length).toBe(4)
    expect(ticks.every((t) => t.amount === 18 && t.effect === 'regen')).toBe(true)
    expect(list.length).toBe(0)
  })

  it('dt 小于间隔要累积，不是每步都跳', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 6, 3)
    expect(tickStatuses(list, 1)).toEqual([])
    expect(tickStatuses(list, 1)).toEqual([])
    expect(tickStatuses(list, 1).length).toBe(1)
  })

  it('dt 跨过多个间隔要连跳多次，不是累加成一条', () => {
    // 服务端按跳数发 damage 事件，合成一条的话飘字数目就不对
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 12, 3)
    expect(tickStatuses(list, 7).length).toBe(2)
  })

  it('没有 interval 的状态永远不跳', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 10, 0.5)
    expect(run(list, 9)).toEqual([])
  })

  it('存活时间短于跳间隔的状态不跳 —— 1 秒的毒不该在第 3 秒补一跳', () => {
    // 原来先把整段 dt 累进 acc 再判到期：1 秒的毒在 tickStatuses(l, 3)
    // 里会先跳一次再被移除。可它只活了 1 秒，一跳都不该有。
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 1, 3)
    expect(tickStatuses(list, 3)).toEqual([])
    expect(list).toHaveLength(0)
  })

  it('同一步多状态到期分别按有效时长结算，不因移除相邻项漏跳', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 1, 3)
    applyStatus(list, 'zhuihun', 3, 5)
    applyStatus(list, 'zaisheng', 6, 18)
    applyStatus(list, 'hunmi', 2)

    const ticks = tickStatuses(list, 9)
    expect(ticks).toHaveLength(3)
    expect(ticks.filter((t) => t.id === 'zhuihun')).toEqual([
      { id: 'zhuihun', effect: 'dot', amount: 5 },
    ])
    expect(ticks.filter((t) => t.id === 'zaisheng')).toEqual([
      { id: 'zaisheng', effect: 'regen', amount: 18 },
      { id: 'zaisheng', effect: 'regen', amount: 18 },
    ])
    expect(list).toEqual([])
    expect(actionBlockedOf(list)).toBe(false)
  })

  it('已有累计时间时跨过到期点也只结算存活期间的跳', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 4, 5)
    expect(tickStatuses(list, 2.5)).toEqual([])
    expect(list[0].remain).toBe(1.5)

    expect(tickStatuses(list, 9)).toEqual([
      { id: 'zhuihun', effect: 'dot', amount: 5 },
    ])
    expect(list).toEqual([])
  })
})

describe('派生函数', () => {
  it('没有减速时移速乘数是 1', () => {
    expect(moveMulOf([])).toBe(1)
  })

  it('一个减速就按它的 mag', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 2, 0.5)
    expect(moveMulOf(list)).toBe(0.5)
  })

  it('两个减速取最强而不是相乘 —— 相乘会很快叠到动不了', () => {
    const list: StatusInstance[] = [
      { id: 'jiansu', remain: 2, mag: 0.5, acc: 0, stacks: 1 },
      { id: 'jiansu', remain: 2, mag: 0.25, acc: 0, stacks: 1 },
    ]
    expect(moveMulOf(list)).toBe(0.25)
  })

  it('DoT 不影响移速', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 6, 3)
    expect(moveMulOf(list)).toBe(1)
  })

  it('昏迷期间不可行动，到期恢复', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'hunmi', 2)
    expect(actionBlockedOf(list)).toBe(true)
    run(list, 2)
    expect(actionBlockedOf(list)).toBe(false)
  })

  it('减速不封动作', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 2, 0.5)
    expect(actionBlockedOf(list)).toBe(false)
  })
})

describe('cloneStatuses', () => {
  it('是深拷贝 —— 和解会拿克隆当新基准重放，浅拷贝会改到原件上', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    const copy = cloneStatuses(list)
    copy[0].remain = 1
    expect(list[0].remain).toBe(9)
  })
})

describe('新增的六个状态', () => {
  it('摄魂 / 致死 / 追魂风箭是 DoT，缚足 / 疾影改移速，眩晕封动作', () => {
    expect(STATUSES.shehun.effect).toBe('dot')
    expect(STATUSES.zhisi.effect).toBe('dot')
    expect(STATUSES.zhuihunfengjian.effect).toBe('dot')
    expect(STATUSES.fuzu.effect).toBe('moveMul')
    expect(STATUSES.jiying.effect).toBe('moveMul')
    expect(STATUSES.xuanyun.effect).toBe('actionBlock')
  })

  it('疾影是唯一有益的移速状态，其余新状态都有害', () => {
    expect(STATUSES.jiying.harmful).toBe(false)
    for (const id of ['shehun', 'zhisi', 'zhuihunfengjian', 'fuzu', 'xuanyun'] as const) {
      expect(STATUSES[id].harmful, id).toBe(true)
    }
  })

  it('致死的每跳量 = 官方 50 ÷ K', () => {
    expect(scaleOfficial(50)).toBe(13)
  })

  it('能叠层的是五个：追魂风箭 10 层，重伤/无力/易伤/幻梦各 3 层（官方明写）', () => {
    expect(STATUSES.zhuihunfengjian.maxStacks).toBe(10)
    expect(STATUSES.zhongshang.maxStacks).toBe(3)
    expect(STATUSES.wuli.maxStacks).toBe(3)
    expect(STATUSES.yishang.maxStacks).toBe(3)
    expect(STATUSES.huanmeng.maxStacks).toBe(3)
    const stacking = new Set(['zhuihunfengjian', 'zhongshang', 'wuli', 'yishang', 'huanmeng'])
    for (const [id, def] of Object.entries(STATUSES)) {
      if (stacking.has(id)) continue
      expect(def.maxStacks ?? 1, id).toBe(1)
    }
  })

  it('眩晕与昏迷是两个 id，因为官方是两个词 —— 图标上显示的是那个名字', () => {
    expect(STATUSES.xuanyun.name).toBe('眩晕')
    expect(STATUSES.hunmi.name).toBe('昏迷')
    expect(STATUSES.xuanyun.glyph).not.toBe(STATUSES.hunmi.glyph)
  })

  it('缚足与减速也是两个 id，同一个判据', () => {
    expect(STATUSES.fuzu.name).toBe('缚足')
    expect(STATUSES.jiansu.name).toBe('减速')
  })
})

describe('叠层', () => {
  it('首次施加是 1 层', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(list[0].stacks).toBe(1)
  })

  it('重复命中涨层，涨到上限就不再涨', () => {
    const list: StatusInstance[] = []
    for (let i = 0; i < 15; i++) applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(list).toHaveLength(1)
    expect(list[0].stacks).toBe(10)
  })

  it('不能叠层的状态重复命中仍然是 1 层', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 6, 3)
    applyStatus(list, 'zhongdu', 6, 3)
    expect(list[0].stacks).toBe(1)
  })

  it('DoT 每跳 = mag × stacks', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(list[0].stacks).toBe(3)
    const ticks = tickStatuses(list, 3)
    expect(ticks).toHaveLength(1)
    expect(ticks[0].amount).toBe(15)
  })

  it('临近跳点叠层保留节奏，下一跳使用新强度乘当前层数', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(tickStatuses(list, 2.5)).toEqual([])

    applyStatus(list, 'zhuihunfengjian', 12, 7)
    expect(tickStatuses(list, 0.5)).toEqual([
      { id: 'zhuihunfengjian', effect: 'dot', amount: 14 },
    ])
    expect(list).toHaveLength(1)
    expect(list[0].stacks).toBe(2)
    expect(list[0].remain).toBeCloseTo(11.5, 6)
  })

  it('到期整条移除，不逐层衰减 —— 官方没写逐层掉，简单规则优先', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 3, 5)
    applyStatus(list, 'zhuihunfengjian', 3, 5)
    tickStatuses(list, 3)
    expect(list).toHaveLength(0)
  })

  it('到期后重新施加从一层与零累计时间开始，不继承旧状态', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 4, 5)
    applyStatus(list, 'zhuihunfengjian', 4, 5)
    expect(tickStatuses(list, 4)).toEqual([
      { id: 'zhuihunfengjian', effect: 'dot', amount: 10 },
    ])
    expect(list).toEqual([])

    applyStatus(list, 'zhuihunfengjian', 12, 7)
    expect(list).toEqual([
      { id: 'zhuihunfengjian', remain: 12, mag: 7, acc: 0, stacks: 1 },
    ])
    expect(tickStatuses(list, 2.5)).toEqual([])
    expect(tickStatuses(list, 0.5)).toEqual([
      { id: 'zhuihunfengjian', effect: 'dot', amount: 7 },
    ])
  })
})

describe('moveMulOf 的减速与加成', () => {
  it('两个减速取更狠的那个', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 5, 0.5)
    applyStatus(list, 'fuzu', 5, 0.25)
    expect(moveMulOf(list)).toBe(0.25)
  })

  it('两个加成取更强的那个 —— 原来取最小值，这是第 1 轮的缺陷', () => {
    const list: StatusInstance[] = [
      { id: 'jiying', remain: 5, mag: 1.15, acc: 0, stacks: 1 },
      { id: 'jiying', remain: 5, mag: 1.4, acc: 0, stacks: 1 },
    ]
    expect(moveMulOf(list)).toBe(1.4)
  })

  it('一慢一快相乘', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'fuzu', 5, 0.5)
    applyStatus(list, 'jiying', 5, 1.2)
    expect(moveMulOf(list)).toBeCloseTo(0.6, 6)
  })

  it('什么都没有还是 1', () => {
    expect(moveMulOf([])).toBe(1)
  })
})

describe('未知与损坏状态的防御', () => {
  it('未知 id 不抛错：tick 清掉、派生函数跳过', () => {
    const list = [{ id: 'ghost' as StatusId, remain: 5, mag: 5, acc: 0, stacks: 1 }]
    expect(() => tickStatuses(list, 1)).not.toThrow()
    expect(list).toEqual([])

    const list2 = [{ id: 'ghost' as StatusId, remain: 5, mag: 0.5, acc: 0, stacks: 1 }]
    expect(() => moveMulOf(list2)).not.toThrow()
    expect(moveMulOf(list2)).toBe(1)
    expect(() => actionBlockedOf(list2)).not.toThrow()
    expect(actionBlockedOf(list2)).toBe(false)
  })

  it('损坏字段先修复：NaN remain 当到期、NaN acc 当 0、stacks<1 当 1', () => {
    const list: StatusInstance[] = [
      { id: 'zhongdu', remain: NaN, mag: 3, acc: 0, stacks: 1 },
    ]
    expect(tickStatuses(list, 1)).toEqual([])
    expect(list).toEqual([])

    const accBad: StatusInstance[] = [
      { id: 'zhongdu', remain: 3, mag: 3, acc: NaN, stacks: 1 },
    ]
    expect(tickStatuses(accBad, 3)).toEqual([
      { id: 'zhongdu', effect: 'dot', amount: 3 },
    ])

    const zeroStacks: StatusInstance[] = [
      { id: 'zhongdu', remain: 3, mag: 3, acc: 0, stacks: 0 },
    ]
    expect(tickStatuses(zeroStacks, 3)).toEqual([
      { id: 'zhongdu', effect: 'dot', amount: 3 },
    ])
  })

  it('tick 的非法 dt 当 0：不回退 remain、不产生 NaN', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 3, 3)
    expect(tickStatuses(list, NaN)).toEqual([])
    expect(list[0].remain).toBe(3)
    expect(Number.isFinite(list[0].acc)).toBe(true)

    const list2: StatusInstance[] = []
    applyStatus(list2, 'zhongdu', 3, 3)
    expect(tickStatuses(list2, -5)).toEqual([])
    expect(list2[0].remain).toBe(3)
  })

  it('moveMul 负 mag 归 0、Infinity 加成忽略，DoT Infinity mag 不吐 Infinity', () => {
    const neg: StatusInstance[] = [
      { id: 'jiansu', remain: 2, mag: -0.5, acc: 0, stacks: 1 },
    ]
    expect(moveMulOf(neg)).toBe(0)

    const inf: StatusInstance[] = [
      { id: 'jiying', remain: 2, mag: Infinity, acc: 0, stacks: 1 },
    ]
    expect(moveMulOf(inf)).toBe(1)

    const dotInf: StatusInstance[] = [
      { id: 'zhongdu', remain: 3, mag: Infinity, acc: 0, stacks: 1 },
    ]
    expect(tickStatuses(dotInf, 3)).toEqual([
      { id: 'zhongdu', effect: 'dot', amount: 0 },
    ])
  })

  it('mag × stacks 溢出成 Infinity 时该跳按 0，不让 Infinity 进扣血', () => {
    // mag 自身有限但乘层数溢出：1e308 * 10 = Infinity。
    // 与同函数把非有限 mag 有限化为 0 的口径一致，这跳也该当 0。
    const list: StatusInstance[] = [
      { id: 'zhuihunfengjian', remain: 3, mag: 1e308, acc: 0, stacks: 10 },
    ]
    const ticks = tickStatuses(list, 3)
    expect(ticks).toHaveLength(1)
    expect(ticks[0].amount).toBe(0)
  })
})

describe('knownStatuses', () => {
  it('坏条目与非字符串 id 不抛错、不入选', () => {
    expect(knownStatuses([null as any, { id: 'toString' } as any])).toEqual([])
    expect(knownStatuses([{ id: 'jiying' } as any])).toHaveLength(1)
  })
})

describe('tickStatuses 资源上限', () => {
  it('异常巨大的 acc 不会一跳产出百万条 tick，也不会留下巨大 acc', () => {
    const list: StatusInstance[] = [
      { id: 'zhongdu', remain: 5, mag: 3, acc: 1e6, stacks: 1 },
    ]
    const ticks = tickStatuses(list, 0)
    expect(ticks.length).toBeLessThan(10)
    expect(list[0].acc).toBeLessThan(STATUSES.zhongdu.interval!)
  })

  it('interval 不大于浮点容差时不空转出海量 tick（0 会直接死循环）', () => {
    // interval <= EPS 时 `acc >= interval - EPS` 恒真，acc -= interval 后依然成立：
    // while 会吐出成千上万条 tick；interval=0 时 acc 根本不减，循环永不退出。
    // 用一个可终止的极小正数造 RED，避免同步死循环把 vitest worker 挂死。
    const table = STATUSES as unknown as Record<string, StatusDef>
    table.tiny = {
      name: '病态间隔', glyph: '病', color: 1, harmful: true,
      effect: 'dot', interval: 1e-7,
    }
    try {
      const list: StatusInstance[] = [
        { id: 'tiny' as StatusId, remain: 1, mag: 3, acc: 0, stacks: 1 },
      ]
      const ticks = tickStatuses(list, 0.001)
      expect(ticks.length).toBeLessThanOrEqual(1)
    } finally {
      delete table.tiny
    }
  })
})
