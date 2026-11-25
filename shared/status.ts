/**
 * 状态（异常）系统。QQ三国 里几乎每一条招式的身份就是它挂的异常
 * ——追魂、缚足、颤栗、昏迷、衰弱、摄魂、易伤、重伤、无力、破甲、虚弱、护盾。
 *
 * 和 shared/sim.ts、shared/pathfind.ts 同一条规矩：**不引用任何环境 API**，
 * 服务端与客户端调用同一份。
 *
 * 设计与推导见 docs/superpowers/specs/2026-08-22-status-system-design.md。
 */

export type StatusId =
  | 'zhuihun' | 'hunmi' | 'jiansu' | 'zaisheng' | 'zhongdu'
  | 'shehun' | 'zhisi' | 'zhuihunfengjian' | 'fuzu' | 'jiying' | 'xuanyun'
  | 'xiandun' | 'zhongshang' | 'shuairuo' | 'wuli' | 'xuruo' | 'huanlingzhi' | 'yishang'
  | 'huanmeng'
  // 官方命中/回避三兄弟：颤栗（飞羽弩箭）、轻灵（燕行术）、破邪（凝神静心）。
  // 官方原文见 reference §3.5 / §3.6，幅度是官方点数、换算见 shared/accuracy.ts
  | 'zhanli' | 'qingling' | 'poxie'
  // demo 自创：反伤（受击时把一部分伤害弹回攻击者）
  | 'fanshang'
  // 官方游侠 120 级鲲鹏凌九霄「移除破甲虚弱」，破甲由此进入状态目录
  | 'pojia'
  // 官方唤灵 110 级云篆玄灵阵「免疫减速」，本 demo 推广为控制免疫
  | 'mianyi'
  // demo 自创：治疗增效（受到治疗提升），复用已有的 healTakenMul 通道
  | 'zhiliao'
  // demo 自创：抗性（缩短挂到身上的异常时长）
  | 'kangxing'
  // demo 自创：嘲讽（强制敌人锁定自己）
  | 'chaofeng'
  // 官方唤灵 60 级铃音琳琅「附近队友造成的伤害提升」
  | 'linyun'

export type StatusEffect =
  | 'dot' | 'regen' | 'moveMul' | 'actionBlock'
  | 'dmgTakenMul' | 'healTakenMul' | 'attrDown' | 'dmgDealtMul' | 'absorb'
  /** 命中点数增减（颤栗为负、破邪为正），读法见 shared/accuracy.ts */
  | 'accuracyDown' | 'accuracyUp' | 'evasionUp'
  /** 反伤比例，读法见 shared/reflect.ts */
  | 'reflect'
  /** 防御下降点数，读法见 shared/defense.ts */
  | 'defenseDown'
  /** 控制免疫标记，读法见 shared/immunity.ts */
  | 'controlImmune'
  /** 异常时长抗性比例，读法见 shared/statusResist.ts */
  | 'statusResist'
  /** 嘲讽标记，读法见 shared/taunt.ts */
  | 'taunt'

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
  /**
   * 叠层上限，缺省 1（不可叠）。目前只有追魂风箭能叠 ——
   * 官方明写「最大叠 10 层」，别的官方状态都没给层数上限。
   */
  maxStacks?: number
  /** 仅 attrDown：mag 扣在哪几条属性上。官方「衰弱＝武力智力−5」就填这两条 */
  attrs?: readonly ('wuli' | 'zhili' | 'tizhi' | 'minjie')[]
  /** 叠到 maxStacks 时自动挂上的另一个状态（官方「幻梦叠 3 层眩晕 2 秒」） */
  trigger?: { id: StatusId; duration: number }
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
  if (!Number.isFinite(v)) return 0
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

  // ---------- 第 2 轮新增 ----------

  // 官方唤灵「摄魂（持续伤害）」。每跳量官方未公布，取 5（与追魂最弱那档同级），
  // **demo 自创**
  shehun: { name: '摄魂', glyph: '摄', color: 0xf0c94b, harmful: true, effect: 'dot', interval: 3 },
  // 官方阴阳士幻剑离火「致死 −50/3s，**无视防御**」。50 ÷ K = 13。
  // 「无视防御」当前无从实现 —— 还没有防御系统，没有防御可无视，第 3 轮补
  zhisi: { name: '致死', glyph: '死', color: 0xd94f4f, harmful: true, effect: 'dot', interval: 3 },
  // 官方游侠旋风箭「追魂风箭，最大叠 10 层」。每跳量官方未公布，取 5，**demo 自创**
  zhuihunfengjian: {
    name: '追魂风箭', glyph: '风', color: 0xcfd8c4, harmful: true,
    effect: 'dot', interval: 3, maxStacks: 10,
  },
  /**
   * 官方「缚足（移动 −50）」。
   * **与「减速」是两个不同的官方名字，所以是两个 id** —— 玩家在头顶图标上
   * 看到的是那个名字，合并会显示错的字。同一个判据见下面的眩晕 vs 昏迷。
   */
  fuzu: { name: '缚足', glyph: '缚', color: 0x6a7fd4, harmful: true, effect: 'moveMul' },
  // 官方仙术士燕行术「疾影（移动 +15）」。原作的「+15」是移动力点数，
  // demo 用的是移速乘数，没有换算关系，所以幅度是 **demo 自创**。
  // 这是**第一个 mag > 1 的移速状态** —— moveMulOf 因此要改，见那个函数
  jiying: { name: '疾影', glyph: '疾', color: 0x7bf5a8, harmful: false, effect: 'moveMul' },
  // 官方游侠旋箭阵「敌人触碰后眩晕」。机械效果与昏迷完全相同，
  // 但官方是两个不同的词（昏迷来自豪杰斧类招式，眩晕来自游侠旋箭阵与
  // 唤灵灵蝶翩幻梦），判据同缚足 vs 减速
  xuanyun: { name: '眩晕', glyph: '眩', color: 0xe8a13a, harmful: true, effect: 'actionBlock' },

  // 官方仙术士 1 级「玄冰护盾：令己方多人处于玄盾状态，受伤 −10%」，
  // 与游侠 1 级「箭神护体：降低自己受到的伤害」（幅度官方未公布，demo 取 0.9）。
  // mag 是**受伤乘数**：< 1 减伤、> 1 易伤；漏传时默认 1（不受影响）。
  // 有益状态所以 harmful=false：驱散不清它，切磋结束按既有规则也不清有益状态。
  xiandun: { name: '玄盾', glyph: '盾', color: 0x5fb4e8, harmful: false, effect: 'dmgTakenMul' },

  // 官方游侠 20 级疾如雷电「重伤（受治疗降低，叠 3 层）+ 多目标」。
  // 官方只给了叠层上限，没给每层的削减幅度——demo 取每层 ×0.8（三层约 ×0.512），
  // 幅度是自创，与 STATUS_SCALE 无关，不许拿官方 DoT 那套换算硬套。
  zhongshang: {
    name: '重伤', glyph: '伤', color: 0xd94f4f, harmful: true,
    effect: 'healTakenMul', maxStacks: 3,
  },

  // 官方豪杰 15 级神工鬼斧「昏迷 + 衰弱（武力智力 −5）」。
  // −5 是官方明写的属性点数；持续时长官方未公布，demo 取 9 秒。
  shuairuo: {
    name: '衰弱', glyph: '衰', color: 0x9b6fd4, harmful: true,
    effect: 'attrDown', attrs: ['wuli', 'zhili'],
  },

  // 官方游侠 70 级日月如箭「无力（造成伤害降低，叠 3 层）+ 多目标」。
  // 每层 ×0.8（三层约 ×0.512）是 demo 自创，官方只给了叠层上限。
  wuli: {
    name: '无力', glyph: '无', color: 0x8a94a6, harmful: true,
    effect: 'dmgDealtMul', maxStacks: 3,
  },

  // 官方唤灵 70 级百川激铃「多目标；虚弱（全属性 −3）」。
  // −3 是官方明写，四条属性都记进 attrPenaltyOf；本 demo 的出伤基数按
  // 削减后的武力/智力现算，体质/敏捷派生（血上限/攻速）仍按既有结算时点，
  // 不做逐 tick 的动态改血——那会在减益到期时留下一个「血上限忽高忽低」的界面问题。
  xuruo: {
    name: '虚弱', glyph: '虚', color: 0x8f7bb5, harmful: true,
    effect: 'attrDown', attrs: ['wuli', 'zhili', 'tizhi', 'minjie'],
  },

  // 官方唤灵 1 级真言灵障「伤害部分转换为可吸收伤害的唤灵之盾」。
  // mag 在这里不是乘数也不是跳量，而是**剩余盾量**，会随受击递减（见 consumeAbsorb）。
  // 官方未公布转化比例/盾额上限，demo 用固定盾量 30、持续 12 秒，明标自创。
  huanlingzhi: {
    name: '唤灵之盾', glyph: '盾', color: 0xf0c94b, harmful: false, effect: 'absorb',
  },

  // 官方游侠 55 级箭无虚发「易伤（叠 3 层），概率叠 1–3 层」。
  // 每层 ×1.2（三层 ×1.728）是 demo 自创，官方只给了叠层上限。
  // 与玄盾 ×0.9 一减一增，按 statusMulOf 的规则相乘。
  yishang: {
    name: '易伤', glyph: '伤', color: 0xe86a4f, harmful: true,
    effect: 'dmgTakenMul', maxStacks: 3,
  },

  // 官方唤灵 140 级灵蝶翩幻梦「幻梦（减速，叠 3 层眩晕 2 秒）」。
  // 减速幅度官方未公布，demo 取每层 ×0.8；叠满触发的眩晕是官方明文。
  huanmeng: {
    name: '幻梦', glyph: '梦', color: 0xb58fe0, harmful: true,
    effect: 'moveMul', maxStacks: 3, trigger: { id: 'xuanyun', duration: 2 },
  },

  // ---------- 官方命中/回避三兄弟 ----------
  // 官方游侠 15 级飞羽弩箭「颤栗（命中率 −10）」。−10 是官方明写的点数，
  // 时长官方未公布，demo 取 9 秒（自创），换算到百分比见 shared/accuracy.ts
  zhanli: { name: '颤栗', glyph: '颤', color: 0x9a7ac0, harmful: true, effect: 'accuracyDown' },
  // 官方仙术士 10 级燕行术「轻灵（回避 +8）」，+8 是官方点数，demo 取 15 秒。
  // 有益状态所以 harmful=false：太极清灵术的驱散不碰它
  qingling: { name: '轻灵', glyph: '灵', color: 0x7bf5a8, harmful: false, effect: 'evasionUp' },
  // 官方仙术士 15 级凝神静心「破邪（命中 +40）」，+40 是官方点数，demo 取 15 秒
  poxie: { name: '破邪', glyph: '邪', color: 0xe8d47a, harmful: false, effect: 'accuracyUp' },

  // demo 自创：反伤。官方没有这个状态名，但「伤害部分转换」类机制
  // （唤灵真言灵障的护盾）说明原作有受击转化思路，这里借来做一个自身增益。
  // 比例官方未公布，取 30%（自创），时长 8 秒（自创）
  fanshang: { name: '反伤', glyph: '反', color: 0xd94f4f, harmful: false, effect: 'reflect' },

  // 官方游侠 120 级鲲鹏凌九霄明文提到「破甲」，但没给破甲的定义或时长。
  // demo 定义为「防御 −mag 点」，mag 取 20、时长 9 秒，均为自创
  pojia: { name: '破甲', glyph: '甲', color: 0xc46a4f, harmful: true, effect: 'defenseDown' },

  // 官方 110 级云篆玄灵阵明文「免疫减速」。demo 把这条推广到全部控制/减速类
  // 状态（清单见 shared/immunity.ts），但**不挡伤害类**。时长 9 秒 demo 自创
  mianyi: { name: '免疫', glyph: '免', color: 0xf0e8a8, harmful: false, effect: 'controlImmune' },

  // demo 自创：治疗增效。mag 就是受治疗乘数（>1 增强），时长 9 秒。
  // 与重伤（healTakenMul <1）一增一减，走 statusMulOf 既有的相乘规则
  zhiliao: { name: '增效', glyph: '愈', color: 0x6ce0a8, harmful: false, effect: 'healTakenMul' },

  // demo 自创：抗性。mag 是异常时长削减比例，封顶 80%（防止完全免疫一切）。
  // 与免疫（mianyi）的区别：免疫是完全挡住控制清单，抗性是缩短**所有**异常
  kangxing: { name: '抗性', glyph: '抗', color: 0x9fd4e8, harmful: false, effect: 'statusResist' },

  // demo 自创：嘲讽。持续时间 6 秒（自创），带此状态者成为敌人的强制目标
  chaofeng: { name: '嘲讽', glyph: '嘲', color: 0xf0a05f, harmful: false, effect: 'taunt' },

  // 官方 60 级铃音琳琅「附近队友造成的伤害提升」。幅度官方未公布，
  // demo 取 +15%（mag=1.15），复用 dmgDealtMul 通道，有益所以驱散不碰
  linyun: { name: '灵韵', glyph: '韵', color: 0xf0d47a, harmful: false, effect: 'dmgDealtMul' },
}

/**
 * 过滤掉本地状态目录里没有的 id。
 *
 * 滚动发布时新服务端可能下发旧客户端不认识的 id。STATUSES 在类型上是
 * `Record<StatusId, …>`，但运行时快照不受类型约束 —— 未知 id 一旦进了
 * tickStatuses / moveMulOf / actionBlockedOf，读 `STATUSES[id]` 就是
 * undefined，整帧预测直接抛错。所有从网络/存档进来的状态列表都先过这里。
 */
export function knownStatuses<T extends { id: string }>(list: readonly T[]): T[] {
  if (!Array.isArray(list)) return []
  // 与快照和解同频（每次快照都跑），用 for 代替 filter 省掉每次的回调闭包。
  // 判据逐字相同，顺序保持不变。
  const out: T[] = []
  for (const s of list) {
    if (!s || typeof s !== 'object') continue
    if (typeof s.id !== 'string') continue
    if (!Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    out.push(s)
  }
  return out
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
  /**
   * 层数。**DoT 每跳 = mag × stacks**。上限见 StatusDef.maxStacks，
   * 不可叠的状态恒为 1。到期是整条移除，不逐层衰减 ——
   * 官方没写逐层掉，简单规则优先。
   */
  stacks: number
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
 *
 * 非法调用直接忽略：未知 id、非正或非有限 duration 一律不挂。
 * mag 非有限时回落到按 effect 的缺省，负 mag 归零——
 * 负 DoT 会把伤害变成回血，负 moveMul 会把预算拉成负数。
 */
export function applyStatus(
  list: StatusInstance[], id: StatusId, duration: number, mag?: number,
): void {
  // 列表是外部进来的容器：快照/存档/坏调用方都可能塞进 null、非数组或空洞。
  // find/push 会直接抛 TypeError，把一次挂状态变成整帧崩掉。与 moveMulOf /
  // cloneStatuses 的坏列表口径一致：不是数组就当无事发生。
  if (!Array.isArray(list)) return
  // 快照/冻结数据里容器可能只读。push 会抛 TypeError，把挂状态变成整帧崩掉；
  // 容器只读时没有安全的就地写法（函数返回 void，不能另交一个新数组），
  // 所以和坏列表一样当无事发生，而不是半改半抛。
  if (!Object.isExtensible(list)) return
  if (!Object.prototype.hasOwnProperty.call(STATUSES, id)) return
  if (!Number.isFinite(duration) || duration <= 0) return
  const def = STATUSES[id]
  // 缺省幅度按效果解释：移速与乘算类减伤缺省是「原价」（1），
  // 其余（dot/regen/actionBlock）是 0。一律缺省 0 会把漏传 mag 的减速当成原地不动，
  // 也会把漏传 mag 的玄盾当成「受到 0 倍伤害」= 无敌。
  const fallback = def.effect === 'moveMul' || def.effect === 'dmgTakenMul'
    || def.effect === 'healTakenMul' || def.effect === 'dmgDealtMul' ? 1 : 0
  const raw = Number.isFinite(mag) ? (mag as number) : fallback
  const m = Math.max(0, raw)
  // 空洞/null/非对象条目不参与同名匹配，但不能让它们把整批状态打断。
  const cur = list.find((s) => s != null && typeof s === 'object' && s.id === id)
  // 同名条目本身只读时，写 mag/remain 会抛；跳过且不再 push 一个同 id 的副本。
  if (cur && !Object.isExtensible(cur)) return
  if (cur) {
    cur.mag = m
    const curRemain = Number.isFinite(cur.remain) && cur.remain > 0 ? cur.remain : 0
    cur.remain = Math.max(curRemain, duration)
    if (!Number.isFinite(cur.acc) || cur.acc < 0) cur.acc = 0
    const curStacks = Number.isFinite(cur.stacks) && cur.stacks >= 1 ? Math.floor(cur.stacks) : 0
    // 叠层：涨到上限就不再涨。不可叠的状态 maxStacks 缺省 1，所以恒为 1
    cur.stacks = Math.min(curStacks + 1, def.maxStacks ?? 1)
    if (def.trigger && cur.stacks >= (def.maxStacks ?? 1)) {
      applyStatus(list, def.trigger.id, def.trigger.duration)
    }
    return
  }
  list.push({ id, remain: duration, mag: m, acc: 0, stacks: 1 })
  const cap = def.maxStacks ?? 1
  if (def.trigger && cap <= 1) applyStatus(list, def.trigger.id, def.trigger.duration)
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
/** 没有跳时共享的空结果。调用方只 for..of 遍历，不会往里写 */
const EMPTY_TICKS: readonly StatusTick[] = Object.freeze([])

export function tickStatuses(list: StatusInstance[], dt: number): StatusTick[] {
  if (!Array.isArray(list)) return EMPTY_TICKS as StatusTick[]
  // 玩家/怪多数没有状态，而这个每个实体每个子步都跑；省掉一次数组分配。
  if (list.length === 0) return EMPTY_TICKS as StatusTick[]
  const ticks: StatusTick[] = []
  const step = Number.isFinite(dt) && dt > 0 ? dt : 0
  for (let i = list.length - 1; i >= 0; i--) {
    const inst = list[i]
    if (!inst || typeof inst !== 'object' || typeof inst.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, inst.id)) {
      list.splice(i, 1)
      continue
    }
    if (!Number.isFinite(inst.remain)) {
      list.splice(i, 1)
      continue
    }
    const def = STATUSES[inst.id]
    if (!Number.isFinite(inst.mag) || inst.mag < 0) inst.mag = 0
    if (!Number.isFinite(inst.acc) || inst.acc < 0) inst.acc = 0
    const maxStacks = def.maxStacks ?? 1
    if (!Number.isFinite(inst.stacks) || inst.stacks < 1) inst.stacks = 1
    else inst.stacks = Math.min(Math.floor(inst.stacks), maxStacks)
    // interval 不大于浮点容差时 while 条件恒真：0/负数会死循环，极小正数会空转出海量 tick
    if (def.interval !== undefined && def.interval > EPS) {
      // 只累积状态「还活着」的那一段。dt 里超过 remain 的部分状态已经到期了，
      // 全额累进 acc 会让存活时间短于跳间隔的状态在到期前多跳一次。
      const active = Math.max(0, Math.min(step, inst.remain))
      inst.acc += active
      // 正常路径下 acc 每轮都会被下面的 while 抽干，恒 < interval。存档 / 快照
      // 若带进一个异常巨大的 acc，while 会空转出几十万条 tick 并把内存打爆；
      // 夹到「本次可累积量 + 一个间隔」后，dt 跨多跳的合法行为不变，单轮跳数有界。
      const accCap = active + def.interval
      if (inst.acc > accCap) inst.acc = accCap
      while (inst.acc >= def.interval - EPS) {
        inst.acc -= def.interval
        ticks.push({
          id: inst.id,
          effect: def.effect as 'dot' | 'regen',
          // 叠层的状态每跳按层数放大（追魂风箭 10 层就是 10 倍）。
          // mag 有限、层数有上限，但两者相乘仍可能溢出成 Infinity
          // （1e308 × 10）；非有限跳量会走进扣血/治疗管线变成 NaN 血量，
          // 坏数据直接当这一跳没有效果。
          amount: (() => {
            const a = inst.mag * inst.stacks
            return Number.isFinite(a) ? a : 0
          })(),
        })
      }
    }
    inst.remain -= step
    if (inst.remain <= EPS) list.splice(i, 1)
  }
  return ticks
}

/**
 * 移速乘数 = **最狠的减速 × 最强的加成**。
 *
 * 第 1 轮写的是「一律取最小值」，那时候只有减速，够用。加入疾影
 * （移速**加成**，mag > 1）之后那个写法就错了：两个疾影会取较小的那个，
 * 而「最强」应该是较大的。这是第 1 轮留下的一个真缺陷。
 *
 * 同方向之间取最强而不是相乘：官方没给合并规则，相乘会让两个 −50 叠成 −75、
 * 三个叠成 −87.5，很快就动不了了。取最强是 MOBA 类的通行做法。
 * 一慢一快则**相乘** —— 它们是两个方向的效果，不该互相吞掉。
 */
export function moveMulOf(list: StatusInstance[]): number {
  if (!Array.isArray(list)) return 1
  let slow = 1
  let haste = 1
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (STATUSES[s.id].effect !== 'moveMul') continue
    if (!Number.isFinite(s.mag)) continue
    const m = Math.max(0, s.mag)
    if (m < 1 && m < slow) slow = m
    if (m > 1 && m > haste) haste = m
  }
  return slow * haste
}

/**
 * 乘算类状态的统一读取入口。mag 是乘数（>1 增强、<1 减弱），叠层按次数复利：
 * 一层 0.8 就是 ×0.8，三层就是 ×0.8³。
 *
 * 同方向取最强而不是相乘：与 moveMulOf 同一条规则——官方没给合并规则，
 * 相乘会让两个 0.9 叠成 0.81，三个叠成 0.729，很快就刀枪不入。
 * 一减一增是两股力量，相乘保留两者的效果。
 *
 * 脏数据一律跳过（未知 id、非有限 / ≤0 的 mag），全无效时返回 1。
 * 快照与存档的 id 不受类型约束，未知 id 不能把乘数变成 0（= 免伤）。
 */
export function statusMulOf(
  list: StatusInstance[], effect: 'dmgTakenMul' | 'healTakenMul' | 'dmgDealtMul',
): number {
  if (!Array.isArray(list)) return 1
  let weaken = 1
  let strengthen = 1
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (STATUSES[s.id].effect !== effect) continue
    if (!Number.isFinite(s.mag) || s.mag <= 0) continue
    const stacks = Number.isFinite(s.stacks) && s.stacks >= 1
      ? Math.min(Math.floor(s.stacks), STATUSES[s.id].maxStacks ?? 1) : 1
    // 不可叠 / 单层状态指数恒为 1，pow(mag,1) 是恒等映射，白调一次。
    const exp = Math.max(1, stacks)
    const raw = exp === 1 ? s.mag : Math.pow(s.mag, exp)
    if (!Number.isFinite(raw) || raw <= 0) continue
    if (raw < 1 && raw < weaken) weaken = raw
    if (raw > 1 && raw > strengthen) strengthen = raw
  }
  return weaken * strengthen
}

/** 受到的伤害乘数。没有玄盾 / 易伤时恒为 1，受伤计算逐位不变 */
export function damageTakenMulOf(list: StatusInstance[]): number {
  return statusMulOf(list, 'dmgTakenMul')
}

/** 受到的治疗乘数。重伤叠满才明显，单层 0.8、三层约 0.512 */
export function healTakenMulOf(list: StatusInstance[]): number {
  return statusMulOf(list, 'healTakenMul')
}

/** 造成的伤害乘数。读施法者身上的无力，读目标身上的没有意义 */
export function damageDealtMulOf(list: StatusInstance[]): number {
  return statusMulOf(list, 'dmgDealtMul')
}

/** 四条属性的削减量。返回负值，直接交给 sumAttrs 与等级/装备属性相加 */
export interface AttrPenalty {
  wuli: number
  zhili: number
  tizhi: number
  minjie: number
}

/** 全零削减量，冻结后供没有属性削减状态时共享（调用方只读） */
export const ZERO_PENALTY: AttrPenalty = { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }
Object.freeze(ZERO_PENALTY)

/**
 * 属性削减量。同名多条只取最强的一档（与移速/减伤同规则，不相加），
 * 只扣 StatusDef.attrs 指定的那几条属性。
 *
 * 返回负值而不是「扣多少」的正数，是为了能直接喂给 sumAttrs：
 * `sumAttrs(sumAttrs(attrsOf, equipBonus), penalty)` 就是当前有效属性。
 */
export function attrPenaltyOf(list: StatusInstance[]): AttrPenalty {
  // 绝大多数实体没有属性削减状态：直接复用冻结常量，只有真削减时才建副本。
  if (!Array.isArray(list)) return ZERO_PENALTY
  let out: AttrPenalty | null = null
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    const def = STATUSES[s.id]
    if (def.effect !== 'attrDown' || !def.attrs) continue
    if (!Number.isFinite(s.mag) || s.mag <= 0) continue
    if (!out) out = { ...ZERO_PENALTY }
    for (const key of def.attrs) out[key] = Math.min(out[key], -s.mag)
  }
  return out ?? ZERO_PENALTY
}

/** 当前剩余盾量之和。脏数据不溶解；盾是可消耗资源，不是常驻乘数 */
export function absorbOf(list: StatusInstance[]): number {
  if (!Array.isArray(list)) return 0
  let total = 0
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (STATUSES[s.id].effect !== 'absorb') continue
    if (!Number.isFinite(s.mag) || s.mag <= 0) continue
    total += s.mag
  }
  return Number.isFinite(total) ? total : 0
}

/**
 * 从状态列表里扣盾，返回实际吸收量。就地改 mag（盾量随受击下降），
 * 盾归零时整条移除；不新增协议字段，也不碰 hp。
 */
export function consumeAbsorb(list: StatusInstance[], amount: number): number {
  if (!Array.isArray(list) || !Number.isFinite(amount) || amount <= 0) return 0
  let left = amount
  let absorbed = 0
  for (const s of list) {
    if (left <= 0) break
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (STATUSES[s.id].effect !== 'absorb') continue
    if (!Number.isFinite(s.mag) || s.mag <= 0) continue
    const used = Math.min(s.mag, left)
    s.mag -= used
    left -= used
    absorbed += used
  }
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i]
    if (s && typeof s.id === 'string'
      && Object.prototype.hasOwnProperty.call(STATUSES, s.id)
      && STATUSES[s.id].effect === 'absorb' && s.mag <= 0) list.splice(i, 1)
  }
  return absorbed
}

export function actionBlockedOf(list: StatusInstance[]): boolean {
  if (!Array.isArray(list)) return false
  // 用 for 而不是 .some：这个函数每个实体每次判定都要跑，.some 每次都建闭包。
  // 判据与原来的回调逐字相同，命中即早退。
  for (const s of list) {
    if (!!s && typeof s.id === 'string'
      && Object.prototype.hasOwnProperty.call(STATUSES, s.id)
      && STATUSES[s.id].effect === 'actionBlock') return true
  }
  return false
}

/** 深拷贝。和解会拿克隆当新基准再重放一遍，浅拷贝会改到原件上 */
export function cloneStatuses(list: StatusInstance[]): StatusInstance[] {
  if (!Array.isArray(list)) return []
  return list.map((s) => ({ ...s }))
}
