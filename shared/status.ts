/**
 * 状态（异常）系统。QQ三国 里几乎每一条招式的身份就是它挂的异常
 * ——追魂、缚足、颤栗、昏迷、衰弱、摄魂、易伤、重伤、无力、破甲、虚弱、护盾。
 *
 * 和 shared/sim.ts、shared/pathfind.ts 同一条规矩：**不引用任何环境 API**，
 * 服务端与客户端调用同一份。
 *
 * 设计与推导见 docs/superpowers/specs/2026-08-22-status-system-design.md。
 */

export type StatusId = 'zhuihun' | 'hunmi' | 'jiansu' | 'zaisheng' | 'zhongdu'

export type StatusEffect = 'dot' | 'regen' | 'moveMul' | 'actionBlock'

export interface StatusDef {
  /** 官方叫法 */
  name: string
  /** 单字图标。不加载素材（腾讯原始美术有版权），图标就是这一个字 */
  glyph: string
  color: number
  /** 供第 2 轮的太极清灵术（「为本屏范围内己方清除不利异常状态」）用 */
  harmful: boolean
  effect: StatusEffect
  /** 仅 dot / regen：几秒一跳 */
  interval?: number
}

/**
 * 官方 → demo 的缩放系数。
 *
 * 官方 DoT 的数是按原作几千点血量定的（饮血剑舞 −80/3s、分光斩影 −150/3s），
 * 而 demo 角色 1 级只有 90~160 血，直接搬两跳就打死一个满血剑侍。
 *
 * K **不能从官方血量推**：考据文档 §4 已核实「官方从不公布各职业的初始属性点」。
 * 所以改从仓库自己做过的唯一一次官方→demo 换算反解——真元入体官方
 * 「每 3 秒回复 70 点」，shared/classes.ts 里写的是 18：
 *
 *     70 ÷ 4 = 17.5 → round → 18   ✓ 与现有值精确吻合
 *
 * 两条附注：
 * 1. **官方没公布的数，K 不适用**。中毒、减速幅度、各种 DoT 的持续时长
 *    官方都没给，那些是 demo 自创，必须逐条标注，不能假装是换算来的。
 * 2. 固定值随等级自然贬值**反而更还原**：原作里 1 级的追魂到 100 级也是
 *    聊胜于无。所以不改成「按最大生命百分比」——那是与官方不同的机制。
 */
export const STATUS_SCALE = 4

/** 官方数值 → demo 数值。只用于官方**确实公布过**的数 */
export function scaleOfficial(v: number): number {
  return Math.round(v / STATUS_SCALE)
}

export const STATUSES: Record<StatusId, StatusDef> = {
  // 官方原文里带追魂的招式：剑侍 饮血剑舞 −80/3s、分光斩影 −150/3s，
  // 豪杰 泣血斧 −20/3s、怒海狂涛 −80/3s，阴阳士 炽炎袭 −20/3s。
  // 同一个状态名、强度各不同——所以幅度挂实例不挂这里，见 StatusInstance.mag
  zhuihun: { name: '追魂', glyph: '魂', color: 0xb45cf2, harmful: true, effect: 'dot', interval: 3 },
  // **全部 demo 自创**：怪物数值官方缺（考据文档 §5 第 2 条）。
  // 竹叶青掉落表里本来就有小毒囊，上毒在原有设定里接得上
  zhongdu: { name: '中毒', glyph: '毒', color: 0x6aa83c, harmful: true, effect: 'dot', interval: 3 },
  // 官方原文「令目标进入昏迷状态（无法行动及回避攻击）」
  hunmi: { name: '昏迷', glyph: '昏', color: 0xe8c86a, harmful: true, effect: 'actionBlock' },
  // 官方只写「降低移动速度」，**幅度是 demo 自创**
  jiansu: { name: '减速', glyph: '慢', color: 0x4f9dff, harmful: true, effect: 'moveMul' },
  // 官方原文「令己方单体处于再生状态，每 3 秒生命值回复 70 点」
  zaisheng: { name: '再生', glyph: '生', color: 0x3fd6a8, harmful: false, effect: 'regen', interval: 3 },
}

export interface StatusInstance {
  id: StatusId
  /** 剩余秒数 */
  remain: number
  /**
   * 幅度，按 effect 解释：dot/regen 是每跳的点数，moveMul 是移速乘数，
   * actionBlock 不用（填 0）。
   *
   * **挂实例而不挂目录**，因为官方的追魂是同一个状态名但强度不同
   * （−80 / −150 / −20）。放目录里就得造「追魂/强追魂/超追魂」三个 id，
   * 那是假的分类。附带好处：本轮不做叠层也能表达强弱差异。
   */
  mag: number
  /**
   * 距下一跳的累积秒数。**不进协议**——客户端每次和解都会把它重置成 0，
   * 所以客户端实际上永远跳不到（正合意，伤害一律不预测）。
   */
  acc: number
}

export interface StatusTick {
  id: StatusId
  effect: 'dot' | 'regen'
  amount: number
}

/**
 * 一招（或一只怪的一次攻击）挂上的一个状态。
 * mag 的含义按状态的 effect 解释，见 StatusInstance.mag。
 *
 * 定义在这里而不是 shared/classes.ts：`ProjectileState` 要带一份走，
 * 而 classes.ts 本来就 import types.ts，反过来就成了循环依赖。
 * 依赖方向是 status.ts ← types.ts ← classes.ts，这一层不依赖任何东西。
 */
export interface StatusApply {
  id: StatusId
  duration: number
  mag?: number
}

/**
 * 浮点容差。`server/room.ts` 那条注释记过这个坑：用秒累加时，跑满一个
 * 3 秒间隔的余量是 1e-15 而不是 0，`>= interval` 判定为假，整整漏掉一跳。
 * 原来的 regens 靠整数 tick 计数绕开，但状态要在客户端按 SIM_DT 子步递减，
 * 没法只用整数 tick。所以改成 EPS 容差 + 「先跳后到期」，
 * 由 tests/status.test.ts 那条「12 秒恰好跳 4 次」钉住。
 */
const EPS = 1e-6

/**
 * 施加一个状态。同名已存在时是**刷新**而不是叠加：
 * 取新的 mag（强度由最近一次命中决定），remain 取两者较大值（只延长不缩短）。
 *
 * 不做「先比 mag 再比 remain」那种复合比较：那会让一次强命中永远盖不住
 * 一个长的弱状态，讲不清也测不顺。
 */
export function applyStatus(
  list: StatusInstance[], id: StatusId, duration: number, mag = 0,
): void {
  const cur = list.find((s) => s.id === id)
  if (cur) {
    cur.mag = mag
    cur.remain = Math.max(cur.remain, duration)
    return
  }
  list.push({ id, remain: duration, mag, acc: 0 })
}

/**
 * 推进一批状态，就地递减并移除到期项，返回本次产生的跳。
 *
 * **先跳后到期**：一个 12 秒 / 间隔 3 秒的再生应该跳 4 次，第 4 跳恰好落在
 * 到期的同一步上，反过来写就会被吃掉。
 *
 * 一次 dt 跨过多个间隔时返回多条而不是一条累加的——服务端按跳数发
 * damage / heal 事件，合成一条的话飘字数目就不对。
 *
 * 调用方：服务端拿返回值扣血/回血；客户端丢弃（HP 只走快照，
 * 预测 HP 必然发散），只借这个函数递减 remain 给图标计时用。
 */
export function tickStatuses(list: StatusInstance[], dt: number): StatusTick[] {
  const ticks: StatusTick[] = []
  for (let i = list.length - 1; i >= 0; i--) {
    const inst = list[i]
    const def = STATUSES[inst.id]
    if (def.interval !== undefined) {
      inst.acc += dt
      while (inst.acc >= def.interval - EPS) {
        inst.acc -= def.interval
        ticks.push({ id: inst.id, effect: def.effect as 'dot' | 'regen', amount: inst.mag })
      }
    }
    inst.remain -= dt
    if (inst.remain <= EPS) list.splice(i, 1)
  }
  return ticks
}

/**
 * 移速乘数。多个减速并存时**取最强而不是相乘**：官方没给合并规则，
 * 这是 demo 的选择——相乘会让两个 −50 叠成 −75、三个叠成 −87.5，
 * 很快就动不了了。取最强是 MOBA 类的通行做法。
 */
export function moveMulOf(list: StatusInstance[]): number {
  let mul = 1
  for (const s of list) {
    if (STATUSES[s.id].effect !== 'moveMul') continue
    if (s.mag < mul) mul = s.mag
  }
  return mul
}

export function actionBlockedOf(list: StatusInstance[]): boolean {
  return list.some((s) => STATUSES[s.id].effect === 'actionBlock')
}

/** 深拷贝。和解会拿克隆当新基准再重放一遍，浅拷贝会改到原件上 */
export function cloneStatuses(list: StatusInstance[]): StatusInstance[] {
  return list.map((s) => ({ ...s }))
}
