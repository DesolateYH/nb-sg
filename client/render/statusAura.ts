import type Phaser from 'phaser'
import { STATUSES, type StatusDef, type StatusId } from '../../shared/status'
import type { StatusNet } from '../../shared/protocol'
import { Y_SCALE, screenY } from './project'

/**
 * 身上的状态特效。
 *
 * 在这之前，状态**唯一的表现是头顶那一个字**（statusIcons.ts）。那一行字能
 * 告诉你「他中了毒」，但要读它得先把视线从战场挪到血条上方那 11px 的一行 ——
 * 混战里没有人会这么做。结果是中毒、缚足、眩晕这些机制在画面上等于不存在：
 * 血莫名在掉、人莫名走得慢、怪莫名不动。
 *
 * 这一层把状态画回**身上**：毒是往上冒的泡、再生是往上飘的光点、缚足是脚下
 * 拖着的镣、昏迷眩晕是绕头转的星。四种画法对应状态目录里已有的四种 effect，
 * 不另造一套分类。
 *
 * 两条约束：
 *   1. **同时最多两种。** 身上挂四五条是常事，全画出来角色会被自己的特效糊住，
 *      而这一层的用途正是「一眼看出他中了什么」。
 *   2. **不建对象。** 玩家 + 怪加起来同屏可能几十个，每个都新建 Graphics /
 *      粒子会把 GC 打爆。所有点由纯函数按时间算出来，画进调用方给的那块
 *      常驻 Graphics 里 —— 和 statusIcons.ts 同一个套路。
 *
 * 「画什么」（auraFor / auraMotes）是纯函数，能在 node 环境单测；
 * 「怎么画」（drawStatusAura）交给 Phaser。
 */

/** 同时画几种。三种以上就糊了 */
export const AURA_MAX = 2

export type AuraKind = 'dot' | 'regen' | 'slow' | 'block' | 'shield'

export interface Aura {
  kind: AuraKind
  /** 胜出的是哪一条状态。并列时按它定序，见 auraFor 的说明 */
  id: StatusId
  color: number
  /** 0..1。叠层越多越浓；不可叠的状态恒为一个中间档 */
  intensity: number
}

/** 一个要画的点。dx/dy 是相对角色**脚下**的偏移，dy 向上为负 */
export interface Mote {
  dx: number
  dy: number
  r: number
  alpha: number
}

const KIND_OF: Record<StatusDef['effect'], AuraKind> = {
  dot: 'dot',
  regen: 'regen',
  moveMul: 'slow',
  actionBlock: 'block',
  // 减伤是护体类效果，先复用「护住」那一档光环；有了专门的盾画法再拆开
  dmgTakenMul: 'block',
  // 重伤是有害的持续减益，复用「掉血」那一档红调
  healTakenMul: 'dot',
  // 衰弱是有害的属性减益，同样走红调
  attrDown: 'dot',
  // 无力是有害的输出减益，走红调
  dmgDealtMul: 'dot',
  // 唤灵之盾有自己的护罩光环，不与昏迷的「转星」混为一谈
  absorb: 'shield',
  // 颤栗是有害的命中下降，走红调；轻灵/破邪是自身的防护与精准，走护体光环
  accuracyDown: 'dot',
  accuracyUp: 'block',
  evasionUp: 'block',
  // 反伤是护体类自身增益，与玄盾同一档护罩光环
  reflect: 'shield',
  // 破甲是有害的防御削减，与衰弱的红调一致
  defenseDown: 'dot',
  // 免疫是护体类自身增益，与玄盾同一档护罩光环
  controlImmune: 'shield',
  // 抗性是护体类自身增益，与免疫同一档
  statusResist: 'shield',
  // 嘲讽是护体类自身增益，与免疫同一档
  taunt: 'shield',
}

/**
 * 取舍顺序：**能不能动 > 掉血 > 走不动 > 回血**。
 * 被 AURA_MAX 挤掉时先保留威胁最大的信息 —— 和 iconRow「有害的排前面」
 * 是同一个道理，只是这里的档位更细。
 */
const PRIORITY: Record<AuraKind, number> = { block: 0, shield: 1, dot: 1, slow: 2, regen: 3 }

/** 不可叠的状态用这个中间档。太淡看不见，太浓会盖住角色 */
const BASE_INTENSITY = 0.55

export function auraFor(list: StatusNet[], max = AURA_MAX): Aura[] {
  // 快照里状态字段可能缺失（undefined）或被显式置成 null；裸读 list.length
  // 会抛 TypeError，把整层状态光效带崩。先当空列表挡掉。
  if (list == null) return []
  // 同屏绝大多数实体没有状态，而 auraFor 每帧每个实体都调一次。
  // 空列表时建 Map + 展开 + 排序 + 切片全是白干，直接返回空结果。
  if (list.length === 0) return []
  // 上限归一到 0 时一个都不画：直接早退，省掉建 Map 与排序。
  const limit = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 0
  if (limit === 0) return []
  const best = new Map<AuraKind, Aura>()
  for (const s of list) {
    // 滚动发布时，旧客户端的快照里可能有新服务端加的状态 id。
    // 不认识就跳过：一个字段不该让整层状态光效跟着抛错消失。
    if (!Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    const def = STATUSES[s.id]
    const kind = KIND_OF[def.effect]
    const maxStacks = def.maxStacks ?? 1
    // 快照里的 stacks 可能是 NaN/Infinity/负数（旧客户端或坏包）。
    // 非有限或不足一层按一层算，别让 NaN 强度传进 auraMotes 变成 0 个点。
    const stacks = Number.isFinite(s.stacks) && s.stacks >= 1 ? s.stacks : 1
    const intensity = maxStacks > 1
      // 叠层进强度：一层起步就比不可叠的淡一点，满层到 1
      ? Math.min(1, 0.3 + 0.7 * (Math.min(stacks, maxStacks) / maxStacks))
      : BASE_INTENSITY
    const cur = best.get(kind)
    // 同一种画法只留一条。取「更有害 → 更浓」的那条，并列时按 id 定序，
    // 这样结果与快照里的顺序无关（顺序一变特效就跳）
    if (cur && (cur.intensity > intensity
      || (cur.intensity === intensity && cur.id <= s.id))) continue
    best.set(kind, { kind, id: s.id, color: def.color, intensity })
  }
  // limit 已在入口归一（负数/非有限按 0），上面已提前早退。
  const vals = [...best.values()]
  // 只有一条（空列表已在入口早退）时排序结果与插入顺序相同，白排一次。
  // 同屏实体常常只中一种状态，跳过这一次 sort。
  if (vals.length > 1) vals.sort((a, b) => PRIORITY[a.kind] - PRIORITY[b.kind])
  return vals.slice(0, limit)
}

/** 确定式的伪随机：同一个 i 永远给同一个数，不用建表也不用 Math.random */
function hash(i: number): number {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** 这一种画法最多几个点 */
const MOTE_MAX = 9
const MOTE_MIN = 3

/**
 * 某一刻要画的点。**纯函数**：同一个 (aura, timeMs) 永远给同一组点，
 * 所以远端玩家与本地玩家的特效不会因为各自的随机数而长得不一样。
 */
export function auraMotes(aura: Aura, timeMs: number): Mote[] {
  const n = MOTE_MIN + Math.round((MOTE_MAX - MOTE_MIN) * aura.intensity)
  const out: Mote[] = []
  for (let i = 0; i < n; i++) {
    const seed = hash(i + 1)
    switch (aura.kind) {
      case 'dot': {
        // 毒泡：从腰际往上冒，一个周期 1.2 秒，冒到头顶就重来
        const t = ((timeMs / 1200) + seed) % 1
        out.push({
          dx: (seed - 0.5) * 22,
          dy: -14 - t * 34,
          r: 3 + seed * 2,
          alpha: (1 - t * 0.85) * aura.intensity,
        })
        break
      }
      case 'regen': {
        // 再生：飘得更高更慢，读作「一直在补」
        const t = ((timeMs / 1600) + seed) % 1
        out.push({
          dx: (seed - 0.5) * 18,
          dy: -10 - t * 44,
          r: 2.6 + seed * 1.8,
          alpha: (1 - t * 0.7) * aura.intensity,
        })
        break
      }
      case 'slow': {
        // 缚足：贴地拖着的一圈镣。**不上升**，绕着脚踝慢慢转
        const a = (timeMs / 900) * Math.PI * 2 * 0.35 + (i / n) * Math.PI * 2
        out.push({
          dx: Math.cos(a) * 16,
          dy: Math.sin(a) * 16 * Y_SCALE,
          r: 3.2,
          alpha: Math.min(1, 1.3 * aura.intensity),
        })
        break
      }
      case 'shield': {
        // 护罩：贴身绕一圈稳稳转动的金色光点，不上升——读作「挡在身前」
        const a = (timeMs / 1400) * Math.PI * 2 * 0.5 + (i / n) * Math.PI * 2
        out.push({
          dx: Math.cos(a) * 20,
          dy: Math.sin(a) * 20 * Y_SCALE - 8,
          r: 3.6,
          alpha: Math.min(1, 1.2 * aura.intensity),
        })
        break
      }
      default: {
        // 昏迷 / 眩晕：绕头顶转的星。转得比缚足快，位置在头上
        const a = (timeMs / 900) * Math.PI * 2 + (i / n) * Math.PI * 2
        out.push({
          dx: Math.cos(a) * 17,
          dy: -46 + Math.sin(a) * 6 * Y_SCALE,
          r: 3.4 + Math.sin(a) * 1,
          alpha: Math.min(1, 1.5 * aura.intensity),
        })
        break
      }
    }
  }
  return out
}

/**
 * 把一个实体身上的状态特效画进 g。**调用方负责 clear**：同一块 Graphics
 * 通常要装下一屏所有实体的光环，逐个 clear 会把前面的擦掉。
 *
 * x / y 是世界坐标的**圆心**（与 PlayerNet.x/y 同一坐标系）。
 */
export function drawStatusAura(
  g: Phaser.GameObjects.Graphics,
  x: number, y: number, list: StatusNet[], timeMs: number,
): void {
  const auras = auraFor(list)
  if (auras.length === 0) return
  const sy = screenY(y)
  // 脚下的环是**读得出来的那一半**：六七个几像素的点在 1× 缩放下几乎看不见，
  // 而一圈贴地的彩色细线在任何缩放下都是一眼的事。点负责说「是什么」
  // （毒是往上冒、镣是绕着转），环负责说「有没有」
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 260)
  for (let i = 0; i < auras.length; i++) {
    const rr = 30 + i * 9
    g.lineStyle(2, auras[i].color, (0.35 + 0.3 * pulse) * auras[i].intensity + 0.15)
    g.strokeEllipse(x, sy, rr * 2, rr * 2 * Y_SCALE)
  }
  for (const aura of auras) {
    for (const m of auraMotes(aura, timeMs)) {
      if (m.alpha <= 0.02) continue
      g.fillStyle(aura.color, m.alpha)
      g.fillCircle(x + m.dx, sy + m.dy, m.r)
      // 一点高光，让点在深色地面上也读得出来。**只给大的那些**，
      // 每个点都加高光等于把点数翻倍
      if (m.r < 2.4) continue
      g.fillStyle(0xffffff, m.alpha * 0.5)
      g.fillCircle(x + m.dx - m.r * 0.3, sy + m.dy - m.r * 0.3, m.r * 0.35)
    }
  }
}
