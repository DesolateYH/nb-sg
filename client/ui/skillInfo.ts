import { CLASSES, type AttackSpec, type MoveDef } from '../../shared/classes'
import { STATUSES, type StatusApply } from '../../shared/status'
import type { ClassId } from '../../shared/types'

/**
 * 把 applies 翻成人话。名字、跳间隔、效果类别一律取自状态目录
 * ——沿用「几何数字从 spec 现算」的同一条铁律，不在这儿写第二份状态说明。
 */
function describeApplies(list: StatusApply[] | undefined): string[] {
  if (!list) return []
  // applies 里的 id 可能来自比客户端新的服务端（滚动发布）：状态目录里
  // 没有的直接跳过 —— 读 STATUSES[a.id].effect 会抛错把技能页打白（与
  // knownStatuses 同一种防御）。
  return list
    .filter((a) => Object.prototype.hasOwnProperty.call(STATUSES, a.id))
    .map((a) => {
      const def = STATUSES[a.id]
      // 叠层上限是状态目录里的不变量，官方明写的那条（追魂风箭 10 层）
      // 如果不出现在技能页，玩家只能从 README 才知道每跳为什么会越打越疼
      const cap = def.maxStacks !== undefined && def.maxStacks > 1
        ? `，最多 ${def.maxStacks} 层`
        : ''
      const trigger = def.trigger
        ? `，叠满 ${def.maxStacks ?? 1} 层触发${STATUSES[def.trigger.id]?.name ?? def.trigger.id} ${def.trigger.duration} 秒`
        : ''
    // mag 为 NaN/±Infinity 时按缺省处理：`??` 只挡 null/undefined，不挡 NaN，
    // 否则技能页会印出「可吸收 NaN 点」。其它输入（含字符串）原样保留。
    const mag = typeof a.mag === 'number' && !Number.isFinite(a.mag) ? undefined : a.mag
    // 持续时间同理：非有限按 0 秒，其它输入原样
    const dur = typeof a.duration === 'number' && !Number.isFinite(a.duration) ? 0 : a.duration
    switch (def.effect) {
      case 'dot':
        return `${def.name} 每 ${def.interval} 秒 −${mag ?? 0}，持续 ${dur} 秒${cap}${trigger}`
      case 'regen':
        return `${def.name} 每 ${def.interval} 秒 +${mag ?? 0}，持续 ${dur} 秒${cap}${trigger}`
      case 'moveMul':
        return `${def.name} 移速 ×${mag ?? 1}，持续 ${dur} 秒${cap}${trigger}`
      case 'actionBlock':
        return `${def.name} ${dur} 秒${cap}${trigger}`
      case 'dmgTakenMul':
        return `${def.name} 受伤 ×${mag ?? 1}，持续 ${dur} 秒${cap}${trigger}`
      case 'healTakenMul':
        return `${def.name} 受治疗 ×${mag ?? 1}，最多 ${def.maxStacks ?? 1} 层，持续 ${dur} 秒`
      case 'attrDown':
        return `${def.name} ${(def.attrs ?? []).join('/')} −${mag ?? 0}，持续 ${dur} 秒`
      case 'dmgDealtMul':
        return `${def.name} 造成伤害 ×${mag ?? 1}，最多 ${def.maxStacks ?? 1} 层，持续 ${dur} 秒`
      case 'absorb':
        return `${def.name} 可吸收 ${mag ?? 0} 点伤害，持续 ${dur} 秒`
      case 'accuracyDown':
        return `${def.name} 命中 ${mag ?? 0} 点，持续 ${dur} 秒${cap}${trigger}`
      case 'accuracyUp':
        return `${def.name} 命中 +${mag ?? 0} 点，持续 ${dur} 秒${cap}${trigger}`
      case 'evasionUp':
        return `${def.name} 回避 +${mag ?? 0} 点，持续 ${dur} 秒${cap}${trigger}`
      case 'reflect':
        return `${def.name} 反弹所受伤害的 ${Math.round((mag ?? 0) * 100)}%，持续 ${dur} 秒${cap}${trigger}`
      case 'defenseDown':
        return `${def.name} 防御 −${mag ?? 0} 点，持续 ${dur} 秒${cap}${trigger}`
      case 'controlImmune':
        return `${def.name} 免疫控制与减速，持续 ${dur} 秒${cap}${trigger}`
      case 'statusResist':
        return `${def.name} 异常持续时间 −${Math.round((mag ?? 0) * 100)}%，持续 ${dur} 秒${cap}${trigger}`
      case 'taunt':
        return `${def.name} 强制敌人锁定自己，持续 ${dur} 秒${cap}${trigger}`
    }
  })
}

/**
 * 蓄气这一行写什么。只报「蓄气 N 秒」会让玩家以为那只是个短暂的出手延迟，
 * 实际上这段时间人钉在原地、挨控还会整条丢失（招式页是唯一能提前说清的地方）。
 * 纯函数，菜单卡片直接拿返回值拼行。
 */
export function castHint(move: MoveDef): string | null {
  if (!Number.isFinite(move.castTime) || move.castTime <= 0) return null
  return `蓄气 ${move.castTime} 秒，期间不能移动，被打断整条丢失`
}

/**
 * 下一招要几级解锁、叫什么、在第几格。技能页开头那句摘要用它，
 * 免得玩家翻到「未解锁」那一区自己一格格数。
 *
 * 槽位取自 `CLASSES[cls].moves` 的顺序（按等级升序），几何与级别
 * 一律现算，不在这儿写第二份表。未知职业 / 坏等级返回 null，
 * 和 skillBarSlots 同一套防御：快照职业比本地表新时技能页不该抛错。
 */
export interface NextUnlock {
  name: string
  level: number
  /** 数字键槽位，1 起 */
  slot: number
}

export function nextUnlockOf(cls: ClassId, level: number): NextUnlock | null {
  if (!Number.isFinite(level) || level < 1) return null
  if (typeof cls !== 'string' || !Object.prototype.hasOwnProperty.call(CLASSES, cls)) return null
  const def = CLASSES[cls]
  if (!def || !Array.isArray(def.moves)) return null
  const idx = def.moves.findIndex((m) => m.level > level)
  if (idx < 0) return null
  const m = def.moves[idx]!
  return { name: m.name, level: m.level, slot: idx + 1 }
}

/**
 * 把一条 AttackSpec 翻成人话。**几何数字一律从 spec 现算，不写死**——
 * 沿用 client/render/Effects.ts 那条铁律：改了 shared/classes.ts 的数值，
 * 技能页会自动跟着变。
 */
/**
 * 单体招的「附加战斗效果」字段。都是这轮补官方招式时加进 AttackSpec 的，
 * 技能页不说清楚的话玩家只能从伤害数字反推，等于白做。
 */
function describeTargetedExtras(
  spec: Extract<AttackSpec, { kind: 'targeted' }>,
): string[] {
  const out: string[] = []
  if (spec.consumeStacks) {
    const name = STATUSES[spec.consumeStacks.id]?.name ?? spec.consumeStacks.id
    out.push(`按目标${name}层数每层 +${spec.consumeStacks.dmgPerStack}，命中后消耗该状态`)
  }
  if (spec.lifesteal) {
    out.push(`按伤害吸血 ${Math.round(spec.lifesteal.base * 100)}%，目标层数越多吸得越多（每层 +${Math.round(spec.lifesteal.perStack * 100)}%）`)
  }
  if (spec.lowHpBonus) {
    out.push(`目标生命低于 ${Math.round(spec.lowHpBonus.threshold * 100)}% 时额外 +${spec.lowHpBonus.bonus}`)
  }
  if (spec.highHpBonus) {
    out.push(`目标生命高于 ${Math.round(spec.highHpBonus.threshold * 100)}% 时额外 +${spec.highHpBonus.bonus}`)
  }
  if (spec.breakShield) out.push(`击破目标护盾并追加 ${spec.breakShield.bonus}`)
  return out
}

export interface SpecInfo {
  /** 判定原型的中文名 */
  proto: string
  /** 射程/半径这类几何，带单位 */
  range: string
  /** 原型特有的附加效果：昏迷、减速、蓄气、存活时长…… */
  extra: string[]
}

export function describeSpec(spec: AttackSpec): SpecInfo {
  switch (spec.kind) {
    case 'targeted':
      return {
        proto: '锁定必中',
        range: `射程 ${spec.range}`,
        extra: [
          ...describeApplies(spec.applies),
          ...describeTargetedExtras(spec),
        ],
      }
    case 'self_aoe':
      return {
        proto: '自身圆形群攻',
        range: `半径 ${spec.radius}`,
        extra: [`击退 ${spec.knockback}`],
      }
    case 'projectile':
      return {
        proto: '追踪弹道',
        range: `射程 ${spec.maxRange}`,
        extra: [`弹速 ${spec.speed}`, ...describeApplies(spec.applies)],
      }
    case 'ground_aoe':
      return {
        proto: '点地圆形群攻',
        range: `射程 ${spec.range} · 半径 ${spec.radius}`,
        // 蓄气不在 spec 上了（搬到 MoveDef.castTime），菜单那边单独列一行
      extra: [],
      }
    case 'line_aoe':
      return {
        proto: '前方线形群攻',
        range: `线长 ${spec.range} · 线宽 ${spec.width}`,
        extra: [
          ...describeApplies(spec.applies),
          ...(spec.shieldBonus ? [`目标每点护盾加伤 ${spec.shieldBonus.perShield}`] : []),
        ],
      }
    case 'arrow_field':
      return {
        proto: '阵法·自动攻击',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [
          `每 ${spec.interval} 秒射一次，存活 ${spec.duration} 秒`,
          '一人同时只有一座（官方规则）',
        ],
      }
    case 'ally_buff':
      return {
        proto: '己方单体增益',
        range: `射程 ${spec.range}`,
        extra: describeApplies(spec.applies),
      }
    case 'ally_area_buff':
      return {
        proto: '己方范围增益',
        range: `半径 ${spec.radius}`,
        extra: describeApplies(spec.applies),
      }
    case 'ally_heal':
      return {
        proto: '己方单体瞬回',
        range: `射程 ${spec.range}`,
        // 选谁不是「最近的」，而是射程内生命最少的那个 —— 规则改过之后
        // 技能页不说清楚，玩家会以为奶妈按了却没给自己加血是 bug
        extra: [`回复 ${spec.heal} 点`, '优先治疗射程内生命最少的队友'],
      }
    case 'dispel':
      return {
        proto: '清除不利状态',
        range: `半径 ${spec.radius}`,
        extra: ['清掉范围内己方的全部不利异常'],
      }
    case 'trap_field':
      return {
        proto: '阵法·陷阱',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [
          `存活 ${spec.duration} 秒`,
          '敌人触碰即触发，阵法随即消失（官方规则）',
          ...describeApplies(spec.applies),
        ],
      }
    case 'rain_field':
      return {
        proto: '阵法·持续落箭',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [`每 ${spec.interval} 秒落一轮，存活 ${spec.duration} 秒`, ...describeApplies(spec.applies)],
      }
    case 'burn_field':
      return {
        proto: '阵法·持续燃烧',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [`存活 ${spec.duration} 秒`, `落地伤害 ×${spec.dmgMul}`, ...describeApplies(spec.applies)],
      }
    case 'guard_field':
      return {
        proto: '阵法·己方减伤',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [`存活 ${spec.duration} 秒`, ...describeApplies(spec.applies)],
      }
    case 'ally_area':
      return {
        proto: '群体瞬回',
        range: `半径 ${spec.radius}`,
        extra: [`回复 ${spec.heal} 点`],
      }
  }
}
