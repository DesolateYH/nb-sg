import {
  GUIDE_TOTAL, guideStepNo, isGuideStepId, nextGuideStep,
  veteranCharacter, withGuideDone, type GuideStepId,
} from '../../shared/domain/guide'
import { BOARD } from '../../shared/npc'
import { KEY } from '../input/Keys'
import { keyLabel } from './keyHints'

/**
 * 新手引导的**记录与文案**。顺序规则在 shared/domain/guide.ts。
 *
 * 记录是**按角色区分的客户端偏好**：一个字段都不进协议、不占服务器存档
 * （方案第 7 节那一行写的就是这个取舍：首版只做本机偏好，不跨设备同步）。
 * 按角色分是必须的 —— 同一台机器上换个角色进来，引导该从头开始；
 * 存一份全局的话第二个角色一进场就发现引导已经「走完了」。
 *
 * **解析必须容错**，和 settings.ts 同一条规矩：localStorage 是用户能直接改的，
 * 一段坏 JSON 不该让游戏白屏；以后给引导加一条步骤，也不该让老玩家的记录
 * 整个作废。所以逐字段取、逐字段筛，缺的补默认值、不认的丢掉。
 */

/** 每个角色一个键。键名前缀和 sg_token / sg_settings 一套写法 */
export const GUIDE_KEY_PREFIX = 'sg_guide_'

export interface GuidePrefs {
  /** 已经做过哪几条。顺序无所谓，nextGuideStep 按 GUIDE_ORDER 取 */
  done: GuideStepId[]
  /** 主动跳过了。跳过之后一条都不显示，直到从设置页重看 */
  skipped: boolean
}

export const DEFAULT_GUIDE_PREFS: GuidePrefs = { done: [], skipped: false }

/**
 * 角色凭据 → 存储键。
 *
 * **不把 token 原样拼进键名。** 它是登录凭据（`sg_token`），多一处落盘就多一处
 * 泄露面，而这里只需要「同一个角色对得上、不同角色分得开」——一个短摘要就够。
 * FNV-1a：短、稳定、跨会话一致；不需要抗碰撞，撞了的后果只是两个角色共用
 * 一份引导记录。
 */
export function guideKeyOf(credential: string): string {
  // welcome 消息来自网络：一条坏消息给出的 null/非字符串凭据不该在
  // credential.length 上抛、把入场打断。退化成空凭据的键（和 '' 同一份记录）
  const s = typeof credential === 'string' ? credential : ''
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  }
  return GUIDE_KEY_PREFIX + h.toString(16).padStart(8, '0')
}

/** raw 是 localStorage 里那个字符串（没存过就是 null） */
export function parseGuidePrefs(raw: string | null): GuidePrefs {
  if (raw === null) return { ...DEFAULT_GUIDE_PREFS, done: [] }
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return { ...DEFAULT_GUIDE_PREFS, done: [] }
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) {
    return { ...DEFAULT_GUIDE_PREFS, done: [] }
  }
  const o = v as Record<string, unknown>
  return {
    // 逐项过 isGuideStepId：表里没有的字符串一律丢掉，否则一条改名过的旧步骤
    // 会永远占着「做过了」的位置，而新那条永远出不来
    done: Array.isArray(o.done) ? o.done.filter(isGuideStepId) : [],
    // 只认真正的布尔。`"false"` 这个字符串是真值，照收的话引导会一直不显示
    skipped: typeof o.skipped === 'boolean' ? o.skipped : DEFAULT_GUIDE_PREFS.skipped,
  }
}

export function serializeGuidePrefs(p: GuidePrefs): string {
  return JSON.stringify(p)
}

/** 本机存过这个角色的引导记录吗。**老角色判定要用它**，见 Guide.seed */
export function hasGuidePrefs(credential: string): boolean {
  try {
    return localStorage.getItem(guideKeyOf(credential)) !== null
  } catch {
    return false
  }
}

/** 从 localStorage 读。**隐私模式下 localStorage 会抛**，所以整段包起来 */
export function loadGuidePrefs(credential: string): GuidePrefs {
  try {
    return parseGuidePrefs(localStorage.getItem(guideKeyOf(credential)))
  } catch {
    return { ...DEFAULT_GUIDE_PREFS, done: [] }
  }
}

export function saveGuidePrefs(credential: string, p: GuidePrefs): void {
  try {
    localStorage.setItem(guideKeyOf(credential), serializeGuidePrefs(p))
  } catch {
    // 存不上就算了。引导记录存不下来是小事（下次重走一遍），为它中断游戏是大事
  }
}

/**
 * 五条提示的文案。**触屏另一份**，理由和 ui/keyHints.ts 一样：手机上没有右键、
 * 没有数字键、更没有 F2，照搬键盘那份等于在教一套按不出来的操作。
 * 键名从 KEY 现算，不手写第二份 —— 手写的迟早和键位对不上。
 */
export function guideText(id: GuideStepId, touch: boolean): string {
  switch (id) {
    case 'move':
      return touch ? '按住左半屏推摇杆走两步' : '右键点地走两步'
    case 'attack':
      return touch ? '点一只怪锁定普攻' : '右键点一只怪普攻'
    case 'bag':
      return touch ? '点左上一排的「背包」看看' : `按 ${keyLabel(KEY.bag)} 打开背包`
    case 'bounty':
      // 手机上没有 E 键：任务栏那颗「用」是接悬赏/采集/打造/发车/买卖的唯一入口。
      // 只说「到木牌接一张」的话，玩家走到跟前仍不知道点哪里才算交互。
      return touch
        ? `走到中心村正西的${BOARD.name}前，点「用」接一张悬赏`
        : `到中心村正西的${BOARD.name}接一张悬赏`
    case 'claim':
      return touch
        ? `打够数回${BOARD.name}前，点「用」交差`
        : `打够数回${BOARD.name}交差`
    case 'map':
      // 手机端没有 M，开图靠任务栏那颗「图」；这一条必须在两份说法里各自说清
      return touch ? '点任务栏的「图」打开全屏地图，看哪座驿站还没去过'
        : `按 ${keyLabel(KEY.map)} 打开全屏地图，看哪座驿站还没去过`
  }
}

/**
 * 背包页正开着吗。
 *
 * **读 DOM 而不是问 Menu。** 背包既能按 F2 打开，也能点任务栏上那一颗，
 * 而后者由 Menu 自己接手、GameScene 收不到回调。只认键盘那条路的话，
 * 手机玩家永远推不过这一条 —— 手机上根本没有 F2。
 * 菜单本来就是 DOM 覆盖层（见 client/ui/Menu.ts），它自己的 aria-selected
 * 就是「现在停在哪一页」最权威的出处。
 */
export function bagPageOpen(): boolean {
  const menu = document.getElementById('menu') as HTMLDivElement | null
  if (menu === null || menu.hidden) return false
  return menu.querySelector('[data-tab="bag"]')?.getAttribute('aria-selected') === 'true'
}

/**
 * 一个角色的引导进度。
 *
 * 只做三件事：装上角色（凭据）、记下做过的动作、答「现在该显示哪一句」。
 * 动作从哪儿来不是它的事 —— GameScene 那边拿的是**已经做到了**的状态
 * （在走路 / 锁着目标 / 背包页开着 / 手上有悬赏 / 交差数大于零），
 * 而不是「按过哪个键」：按了键但被服务端拒掉的那次不算做到。
 */
export class Guide {
  /** 角色凭据。welcome 之前是空串，这时一律不落盘 */
  private credential = ''
  private prefs: GuidePrefs = { ...DEFAULT_GUIDE_PREFS, done: [] }
  /** 本机没存过这个角色的记录。老角色判定只在这种情况下才做 */
  private fresh = true
  private seeded = false

  /** 首次装上或切换角色时读本机偏好；同凭据重连保留当前会话状态。 */
  bind(credential: string): void {
    if (credential === '' || credential === this.credential) return
    this.credential = credential
    this.fresh = !hasGuidePrefs(credential)
    this.prefs = loadGuidePrefs(credential)
    this.seeded = false
  }

  /**
   * 老角色第一次在本机进场时把引导整条收起来。
   *
   * 首次装上或切换角色后只做一次：判据是「本机没有这个角色的记录」+「角色已经在玩了」。
   * 不做这一步的话，换台机器登录一个 8 级角色，第一眼看到的是
   * 「右键点地走两步」。
   */
  seed(a: { level: number; kills: number; bounties: number }): void {
    if (this.seeded) return
    this.seeded = true
    if (!this.fresh || !veteranCharacter(a)) return
    this.prefs = { ...this.prefs, skipped: true }
    this.save()
  }

  /** 记一条做过了。已经记过就什么都不做 —— 不然每帧都在写 localStorage */
  record(id: GuideStepId): void {
    if (this.prefs.done.includes(id)) return
    this.prefs = { ...this.prefs, done: withGuideDone(this.prefs.done, id) }
    this.save()
  }

  skip(): void {
    if (this.prefs.skipped) return
    this.prefs = { ...this.prefs, skipped: true }
    this.save()
  }

  /** 设置页「重看引导」。**连做过的记录一起清**，否则重看只剩最后一条 */
  restart(): void {
    this.prefs = { done: [], skipped: false }
    this.save()
  }

  /** 这一刻要显示的那一句。没有（跳过 / 走完 / 老角色）返回 null */
  hint(touch: boolean): string | null {
    const step = nextGuideStep(this.prefs)
    if (step === null) return null
    return `引导 ${guideStepNo(step)}/${GUIDE_TOTAL} · ${guideText(step, touch)}`
  }

  /** 走到第几条了。单测与浏览器检查用它断言，不必去看那句文案 */
  get step(): GuideStepId | null {
    return nextGuideStep(this.prefs)
  }

  /**
   * 设置页那一行右边那个字。**跳过优先**：跳过之后「第几条」没有意义。
   *
   * 三个字以内：菜单里那一列宽 3.5em（见 index.html 的 `#menu-body .row .v`），
   * 「第 1/5 条」会折成两行 —— 拍图验过。
   */
  get statusText(): string {
    if (this.prefs.skipped) return '已跳过'
    const step = nextGuideStep(this.prefs)
    return step === null ? '已走完' : `${guideStepNo(step)}/${GUIDE_TOTAL}`
  }

  get skipped(): boolean {
    return this.prefs.skipped
  }

  private save(): void {
    if (this.credential === '') return
    saveGuidePrefs(this.credential, this.prefs)
  }
}
