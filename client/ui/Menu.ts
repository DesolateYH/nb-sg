import { attrsOf, attackCdOf, mainAttrOf, maxHpOf, type Attrs } from '../../shared/attrs'
import { CLASSES, attackRangeOf, type MoveDef } from '../../shared/classes'
import { INVENTORY_SLOTS } from '../../shared/constants'
import { itemDetail, itemName } from '../../shared/items'
import { BUYBACK, MERCHANT, SMITH, STOCK, liquidationValue } from '../../shared/npc'
import { RECIPES, craftSourceHint } from '../../shared/craft'
import {
  EQUIPS, EQUIP_PARTS, PART_NAME, equipBonus, equipOf, type Equipped,
} from '../../shared/equip'
import { sumAttrs } from '../../shared/attrs'
import {
  BOUNTIES, bountyDone, bountyOf, bountyRewardText, bountyTargetName, bountyUnit, type BountyState,
} from '../../shared/bounty'
import {
  WAYSTATIONS, distFromVillage, type Waystation,
} from '../../shared/waystation'
import { MOBS } from '../../shared/mobs'
import { PARTY_MAX, PARTY_SHARE_RANGE, PARTY_TOTAL_MUL, partySharePreview } from '../../shared/party'
import { rankPlayers, statsLines, type Stats } from '../../shared/stats'
import { ACHIEVEMENTS, achieveCount } from '../../shared/achievement'
import type { ClientMsg, StatusNet } from '../../shared/protocol'
import { sfx } from '../audio/sfx'
import type { ClassId, InventorySlot } from '../../shared/types'
import type { Keys } from '../input/Keys'
import { castHint, describeSpec, nextUnlockOf } from './skillInfo'
import {
  bagFillState, bagSellEstimateLine, inventorySummary, itemKindOf, ownedCount,
  shopBuyPowerLine, shopResaleLine,
} from './bagInfo'
import { bagFullBadgeOf, craftBadgeOf, menuBadges, type MenuBadges } from './menuBadges'
import { bountyBestLine, bountySummary } from './bountyInfo'
import { achieveHint } from './achieveHint'
import { volumeLabel } from './volumeLabel'
import { noZoomNote } from './settingsCopy'
import { statusRows } from './statusInfo'
import { classNameOf } from './classInfo'
import { craftSummary, inventoryCountOf } from './craftInfo'
import {
  creekStationLine, travelNextHint, travelSummary, travelZonePrepLine,
} from './travelInfo'
import { menuCatalogLine, preloadMenuCatalog } from './menuCatalogBridge'
import { catalogEntryVisible } from './menuVisibility'
import { regionRouteLine, regionTodayLine, stationFootLines } from './travelFoot'
import { storyChapterRewardLines, storyTodayHeadLine } from './storyChapterInfo'
import { npcReadoutSummary, preloadNpcReadout } from './npcReadoutBridge'
import {
  DEFAULT_SETTINGS, fullscreenSupported, loadSettings, saveSettings, type Settings,
} from './settings'
import { loadHudPrefs, saveHudPrefs, setHudPref, type HudPrefs } from './hudPrefs'
import { hudPrefsToggleRows } from './hudPrefsRows'
import { tabMotionToken, tabTransition } from './tabMotion'
import { badgeUrgency } from './badgePulse'
import { feedbackState } from './buttonFeedback'
import { menuOpenToken } from './menuOpenMotion'
import { buyBlockReason } from './disabledReason'
import { bountyClaimBlockReason, bountyTakeBlockReason } from './bountyReason'
import { craftBlockReason } from './craftReason'
import { duelBlockReason, inviteBlockReason } from './partyReason'
import { emptyListCopy } from './emptyCopy'
import { travelBlockReason } from './travelReason'
import { equipCompareLine } from './equipCompare'
import { sectionTitle } from './sectionTitle'
import { sellRowOrder } from './sellOrder'
import { shopSavingsLine } from './shopSavingsLine'
import { equipBlockReason, unequipBlockReason, useBlockReason } from './bagReason'

/** 任务栏上那两颗**动作**按钮（不是菜单页）。见 client/index.html 的 data-act */
export type BarAction = 'use' | 'map'

export type MenuTab = 'char' | 'bag' | 'skill' | 'shop' | 'craft' | 'bounty' | 'travel' | 'party' | 'sys'

/** 菜单要显示的一切。全部取自已有状态，**没有一个字段是为菜单新加进协议的** */
export interface MenuView {
  cls: ClassId
  nickname: string
  level: number
  hp: number
  maxHp: number
  exp: number
  expNext: number
  wuzhu: number
  inventory: InventorySlot[]
  /** 身上三个部位穿了什么。人物页与背包页都要用 */
  equipped: Equipped
  /** 手上那张悬赏，没接是 null */
  bounty: BountyState | null
  /** 站在悬赏木牌前了吗。和 nearMerchant 同一个用法：只决定显示什么 */
  nearBoard: boolean
  /** 脚下这座驿站，没站在任何一座前是 null。同样只决定显示什么 */
  atStation: Waystation | null
  /** 站在铁匠炉前了吗。和 nearMerchant 同一个用法 */
  nearSmith: boolean
  /** 踏勘过的驿站 id。没踏勘过的那几行置灰 */
  visited: string[]
  /** 已领过奖励的主线任务 id（只在内存）。悬赏页顶部逐章列出奖励进度 */
  storyClaimed: readonly string[]
  /** 自己当前位置。驿站页用它指一句「下一座该去哪」 */
  selfX: number
  selfY: number
  /** 自己的 id。组队页要把「我」从名单里区分出来 */
  myId: string
  /** 队友 id（含自己）。空数组 = 没组队 */
  party: string[]
  /** 谁邀请了我，没有是 null */
  invitedBy: string | null
  /** 房间里的其他玩家。组队页从这里挑人邀请 */
  others: { id: string; nickname: string; cls: ClassId; level: number; kills: number }[]
  /** 正在和谁切磋、谁向我邀战。都在组队页里显示 */
  duelFoe: string | null
  duelInvitedBy: string | null
  /** 自己的累计战绩，人物页最底下那一块 */
  stats: Stats
  /** 身上的状态（异常）。头顶的图标只有一个字，这里给全名与剩余秒数 */
  statuses: StatusNet[]
  /**
   * 站在货郎摊前了吗。**只用来决定商店页显示什么**——能不能成交由服务端判，
   * 见 server/net.ts 的 tradeReady。按钮从来不是权限。
   */
  nearMerchant: boolean
}

const TABS: MenuTab[] = ['char', 'bag', 'skill', 'shop', 'craft', 'bounty', 'travel', 'party', 'sys']

/** 属性字段名 → 中文。装备加成那一行要用 */
const ATTR_NAME: Record<string, string> = {
  wuli: '武力', zhili: '智力', tizhi: '体质', minjie: '敏捷',
}

/** 昵称是玩家可控的字符串，进 innerHTML 前必须转义。不依赖上游的 validNickname */
function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string
  ))
}

/** 悬停提示：把 itemDetail 压成一句短文本，背包与商店共用 */
function itemTip(id: string): string {
  const d = itemDetail(id as never)
  return d ? esc([d.kindLabel, d.useText, d.equipText].filter(Boolean).join(' · ')) : ''
}

/**
 * 当前状态列表。名字与效果说明一律取自状态目录，不在这儿写第二份
 * ——和 skillInfo.ts 的 describeApplies 同一条规矩。
 */
function renderStatuses(list: StatusNet[]): string {
  const rows = statusRows(list)
  if (rows.length === 0) return `<div class="row"><span class="d">${esc(emptyListCopy('statusNone'))}</span></div>`
  return rows.map((r) => row(r.name, r.remain, r.desc, r.off)).join('')
}

function row(k: string, v: string | number, d: string, off = false): string {
  return `<div class="row"><span class="k">${k}</span><span class="v">${v}</span>`
    + `<span class="d${off ? ' off' : ''}">${d}</span></div>`
}

/**
 * Tab 呼出的统一菜单，三个标签页：人物 / 背包 / 技能。
 *
 * 用原生 DOM 而不是 Phaser 对象，和 ChatBox 同一个理由——canvas 里没有真正的
 * 文本排版。代价是不跟 canvas 一起 FIT 缩放，对固定位置的面板不是问题。
 * 覆盖层自己会吃掉鼠标事件，所以点菜单不会漏成「右键点地移动」。
 */
export class Menu {
  private root: HTMLDivElement
  private body: HTMLDivElement
  private bar: HTMLDivElement
  private listeners = new AbortController()
  private tabBtns: HTMLButtonElement[]
  /**
   * 右下角常驻的那排按钮。菜单键位只写在入场页说明里的话，一进游戏就没人知道
   * 还有菜单这回事——这排既是键位提示也能直接点。
   */
  private barBtns: HTMLButtonElement[]
  private tab: MenuTab = 'char'
  private last: MenuView | null = null

  /**
   * 设置。**Menu 自己持有而不是 GameScene 传进来**：它是纯客户端偏好，
   * 一个字段都不进协议，也不该跟着每帧的 MenuView 重新拷一遍。
   * 改动通过 onSettings 回调告诉外面（音量给音频、缩放给摄像机）。
   */
  private settings: Settings = loadSettings()
  private onSettings: ((s: Settings) => void) | null = null
  /** HUD 显示开关（伤害 / 队伍 / 帧率）。同样是纯客户端偏好，Menu 持有 */
  private hudPrefs: HudPrefs = loadHudPrefs()
  private onHudPrefs: ((p: HudPrefs) => void) | null = null
  /** 点「全屏」那颗按钮时调。由 GameScene 装，它才拿得到 Phaser 的 scale */
  private onFullscreen: (() => void) | null = null
  /** 任务栏上「用」/「图」两颗的回调。由 GameScene 装 */
  private onAct: ((a: BarAction) => void) | null = null
  /** 现在是不是全屏。只影响按钮上那两个字 */
  private isFullscreen = false

  constructor(private keys: Keys, private send: (m: ClientMsg) => void) {
    // 三本志与 3000 条 NPC 读数都拆成独立 chunk：进场就开始拉，
    // 但不进入口 JS 的解析路径
    for (const kind of ['world', 'social', 'misc'] as const) if (catalogEntryVisible(kind)) void preloadMenuCatalog(kind)
    void preloadNpcReadout()
    this.root = document.getElementById('menu') as HTMLDivElement
    this.body = document.getElementById('menu-body') as HTMLDivElement
    this.tabBtns = [...this.root.querySelectorAll<HTMLButtonElement>('[data-tab]')]

    const bar = this.bar = document.getElementById('taskbar') as HTMLDivElement
    // 入场页是一层 z-index 10 的全屏覆盖，任务栏比它高，所以先藏着，
    // 进了游戏（Menu 被 GameScene.create 构造）才露出来
    bar.hidden = false
    this.barBtns = [...bar.querySelectorAll<HTMLButtonElement>('[data-open]')]
    for (const b of this.barBtns) {
      b.addEventListener('click', () => {
        sfx.play('ui')
        this.toggle(b.dataset.open as MenuTab)
      }, { signal: this.listeners.signal })
    }
    // 任务栏上那两颗**不是菜单页**（「用」= 交互、「图」= 全屏地图），
    // 走 data-act 另接一路。它们是触屏端唯一的入口 —— canvas 上那一簇按钮
    // 位置全被占满了，见 client/ui/touchLayout.ts 的说明
    for (const b of bar.querySelectorAll<HTMLButtonElement>('[data-act]')) {
      b.addEventListener('click', () => this.onAct?.(b.dataset.act as BarAction), {
        signal: this.listeners.signal,
      })
    }
    bar.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: this.listeners.signal })

    for (const b of this.tabBtns) {
      b.addEventListener('click', () => {
        // 'ui' 这个音在表里躺了很久没人放（tests/sfx.test.ts 有一条
        // 「表里每一个音都真的有代码在放」把它揪出来）。菜单换页正是它的用途：
        // 一声极短的高音方波，读作「点到了」
        sfx.play('ui')
        this.open(b.dataset.tab as MenuTab)
      }, { signal: this.listeners.signal })
    }
    // 页签与任务栏按钮的按下/悬停反馈：只写自己的 data-feedback，CSS 上样式，
    // 不碰 inline style。状态裁决是纯函数，见 ui/buttonFeedback.ts。
    for (const b of [...this.tabBtns, ...this.barBtns]) {
      const set = (hover: boolean, press: boolean): void => {
        b.setAttribute('data-feedback', feedbackState(hover, press))
      }
      b.addEventListener('pointerenter', () => set(true, false), { signal: this.listeners.signal })
      b.addEventListener('pointerleave', () => set(false, false), { signal: this.listeners.signal })
      b.addEventListener('pointerdown', () => set(true, true), { signal: this.listeners.signal })
      b.addEventListener('pointerup', () => set(true, false), { signal: this.listeners.signal })
    }
    const close = document.getElementById('menu-close') as HTMLButtonElement
    close.addEventListener('click', () => this.close(), { signal: this.listeners.signal })

    // 背包格子是事件委托：格子每次重绘都是新元素，逐个挂监听会漏
    this.body.addEventListener('click', (e) => {
      const el = e.target as HTMLElement
      const use = el.closest<HTMLButtonElement>('[data-slot]')
      if (use && !use.disabled) {
        this.send({ t: 'useItem', slot: Number(use.dataset.slot) })
        return
      }
      const buy = el.closest<HTMLButtonElement>('[data-buy]')
      if (buy && !buy.disabled) {
        // itemId 与件数都会在服务端重新校验一遍（协议层收窄 + tradeReady），
        // 这里塞什么都不会越权
        this.send({
          t: 'shopBuy',
          itemId: buy.dataset.buy as keyof typeof STOCK,
          count: Number(buy.dataset.count),
        })
        return
      }
      const sell = el.closest<HTMLButtonElement>('[data-sell]')
      if (sell && !sell.disabled) {
        this.send({
          t: 'shopSell',
          slot: Number(sell.dataset.sell),
          count: Number(sell.dataset.count),
        })
        return
      }
      const wear = el.closest<HTMLButtonElement>('[data-equip]')
      if (wear && !wear.disabled) {
        this.send({ t: 'equip', slot: Number(wear.dataset.equip) })
        return
      }
      const off = el.closest<HTMLButtonElement>('[data-unequip]')
      if (off && !off.disabled) {
        this.send({ t: 'unequip', part: off.dataset.unequip as never })
        return
      }
      const take = el.closest<HTMLButtonElement>('[data-take]')
      if (take && !take.disabled) {
        this.send({ t: 'bountyTake', id: take.dataset.take as never })
        return
      }
      if (el.closest<HTMLButtonElement>('[data-claim]')) {
        this.send({ t: 'bountyClaim' })
        return
      }
      const go = el.closest<HTMLButtonElement>('[data-travel]')
      if (go && !go.disabled) {
        this.send({ t: 'travel', to: go.dataset.travel as never })
        sfx.play('travel')
        return
      }
      const forge = el.closest<HTMLButtonElement>('[data-craft]')
      if (forge && !forge.disabled) {
        this.send({ t: 'craft', out: forge.dataset.craft as never })
        sfx.play('forge')
        return
      }
      const inv = el.closest<HTMLButtonElement>('[data-invite]')
      if (inv && !inv.disabled) {
        this.send({ t: 'partyInvite', id: inv.dataset.invite as string })
        return
      }
      if (el.closest<HTMLButtonElement>('[data-party-accept]')) {
        this.send({ t: 'partyAccept' })
        return
      }
      if (el.closest<HTMLButtonElement>('[data-party-decline]')) {
        this.send({ t: 'partyDecline' })
        return
      }
      if (el.closest<HTMLButtonElement>('[data-party-leave]')) {
        this.send({ t: 'partyLeave' })
        return
      }
      // 全屏**必须在用户手势里发起**，所以只能挂在这颗按钮的 click 上，
      // 不能做成一个「开局自动进全屏」的设置项
      if (el.closest<HTMLButtonElement>('[data-fullscreen]')) {
        this.onFullscreen?.()
        return
      }
      const duel = el.closest<HTMLButtonElement>('[data-duel]')
      if (duel && !duel.disabled) {
        this.send({ t: 'duelRequest', id: duel.dataset.duel as string })
        return
      }
      if (el.closest<HTMLButtonElement>('[data-duel-accept]')) {
        this.send({ t: 'duelAccept' })
        return
      }
      if (el.closest<HTMLButtonElement>('[data-duel-decline]')) {
        this.send({ t: 'duelDecline' })
        return
      }
      if (el.closest<HTMLButtonElement>('[data-duel-leave]')) {
        this.send({ t: 'duelLeave' })
      }
    }, { signal: this.listeners.signal })

    // 滑块要听 input 而不是 click：拖动过程中就要能听见 / 看见变化。
    // **音量这一步不能走整页 patch()**：render 会用 innerHTML 换掉整个 body，
    // 浏览器正在拖的那个 input 随即脱离文档，委托在 body 上的后续 input 事件
    // 全都收不到 —— 表现为拖一下就失灵。只就地改百分比文字。
    this.body.addEventListener('input', (e) => {
      const el = e.target as HTMLInputElement
      if (el.dataset.set !== 'volume') return
      const volume = Number(el.value) / 100
      if (!Number.isFinite(volume)) return
      this.patch({ volume }, false)
      // 轻量 DOM 替身（单测里）未必实现 querySelector；找不到就不更新文字，
      // 设置本身与 onSettings 回调已经生效，不该因为一个标签缺失而抛错。
      const label = this.body.querySelector?.('[data-volume-label]')
      if (label) label.textContent = volumeLabel(volume)
    }, { signal: this.listeners.signal })
    this.body.addEventListener('change', (e) => {
      const el = e.target as HTMLInputElement
      if (el.dataset.set === 'minimap') this.patch({ minimap: el.checked })
      if (el.dataset.set === 'shake') this.patch({ shake: el.checked })
      if (el.dataset.hud !== undefined) this.patchHud(el.dataset.hud as keyof HudPrefs, el.checked)
    }, { signal: this.listeners.signal })

    // 右键落在菜单上不该弹浏览器菜单
    this.root.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: this.listeners.signal })
  }

  /** 装设置的接收方，并立刻回调一次当前值 —— 开局就要按存下来的设置生效 */
  onSettingsChange(fn: (s: Settings) => void): void {
    this.onSettings = fn
    fn(this.settings)
  }

  /** 装 HUD 开关的接收方，并立刻回调一次当前值（同 onSettingsChange） */
  onHudPrefsChange(fn: (p: HudPrefs) => void): void {
    this.onHudPrefs = fn
    fn(this.hudPrefs)
  }

  /** 装全屏开关。不支持全屏的环境下这颗按钮根本不会画出来 */
  /** 装任务栏那两颗动作按钮的回调 */
  onBarAction(cb: (a: BarAction) => void): void {
    this.onAct = cb
  }

  onFullscreenToggle(fn: () => void): void {
    this.onFullscreen = fn
  }

  /** 进出全屏之后刷新按钮文案。只在开着设置页时才值得重画 */
  setFullscreen(on: boolean): void {
    if (this.isFullscreen === on) return
    this.isFullscreen = on
    if (this.isOpen && this.tab === 'sys') this.render()
  }

  private patch(part: Partial<Settings>, rerender = true): void {
    this.settings = { ...this.settings, ...part }
    saveSettings(this.settings)
    this.onSettings?.(this.settings)
    if (rerender) this.render()
  }

  private patchHud(key: keyof HudPrefs, on: boolean): void {
    this.hudPrefs = setHudPref(this.hudPrefs, key, on)
    saveHudPrefs(this.hudPrefs)
    this.onHudPrefs?.(this.hudPrefs)
    this.render()
  }

  get isOpen(): boolean {
    return !this.root.hidden
  }

  /**
   * 已经停在这一页就收起，否则切到这一页。所以 Tab 按两下是开→关，
   * 在背包页按 Tab 是切到人物页——和任务栏上「人物 Tab」「背包 F2」
   * 那两个标签说的完全一致。
   */
  toggle(tab: MenuTab): void {
    if (this.isOpen && tab === this.tab) this.close()
    else this.open(tab)
  }

  open(tab: MenuTab): void {
    const next = TABS.includes(tab) ? tab : 'char'
    // 换页入场动画只在 open 这一刻写令牌：body 每 10Hz 只换 innerHTML，
    // data-tab-motion 不会跟着重绘，动画不会被重放的整页刷新冲掉。
    const motion = tabTransition(this.tab, next, TABS)
    const token = tabMotionToken(this.body.getAttribute?.('data-tab-motion'), motion.direction)
    this.tab = next
    this.root.hidden = false
    // 菜单期间屏蔽游戏按键，否则在菜单里按 D 会喝掉一瓶金创药
    this.keys.uiActive = true
    this.markActive()
    this.render()
    this.body.setAttribute('data-tab-motion', token)
    // 打开整块的入场令牌写在 root 上：关闭仍即时，键位/屏蔽时序不变
    this.root.setAttribute('data-menu-motion', menuOpenToken(this.root.getAttribute?.('data-menu-motion')))
  }

  close(): void {
    this.root.hidden = true
    this.keys.uiActive = false
    this.markActive()
  }

  /** 页面节点会留给下一次入场，旧实例不能继续处理其操作。 */
  destroy(): void {
    if (this.listeners.signal.aborted) return
    this.listeners.abort()
    this.close()
    this.bar.hidden = true
  }

  /** 标签页与任务栏共用一套高亮：任务栏那颗亮着，就说明菜单正停在那一页 */
  private markActive(): void {
    for (const b of this.tabBtns) {
      b.setAttribute('aria-selected', String(b.dataset.tab === this.tab))
    }
    for (const b of this.barBtns) {
      b.setAttribute('aria-selected', String(this.isOpen && b.dataset.open === this.tab))
    }
  }

  /**
   * 菜单第一次打开之前从没喂过数据。调用方现在是 10Hz 节流的
   * （见 GameScene 的 MENU_INTERVAL_MS），所以第一帧打开时得有一条
   * 「必须立刻喂」的通道，否则会闪一下空面板再填上。
   */
  get hasData(): boolean {
    return this.last !== null
  }

  update(v: MenuView): void {
    this.last = v
    this.markBadges(menuBadges(v), craftBadgeOf(
      craftSummary(v.inventory, v.wuzhu, v.level, v.nearSmith).craftable,
    ), bagFullBadgeOf(inventorySummary(v.inventory, v.level)))
    // 设置页只显示 settings / isFullscreen（由 patch 与 setFullscreen 即时更新），
    // 不读这一次的 v。10Hz 的整页重绘只会把正在拖动的滑块整块换掉，
    // 顺带把 syncQuest 补挂的那一行也冲掉（见 GameScene 里那段顺序说明）。
    // 其他页仍然要跟着快照走，照常重画。
    if (this.isOpen && this.tab !== 'sys') this.render()
  }

  /** 有可交差的悬赏 / 待回应的邀请时，在对应页签与任务栏按钮上点一颗红点 */
  private markBadges(b: MenuBadges, craft: boolean, bagFull: boolean): void {
    const put = (sel: string, on: boolean): void => {
      const nodes = [
        ...this.root.querySelectorAll<HTMLElement>(`[data-tab="${sel}"]`),
        ...this.bar.querySelectorAll<HTMLElement>(`[data-open="${sel}"]`),
      ]
      // 脉冲紧急度由纯函数定：组队邀请急、其余缓。只写自己的 data-*，
      // 绝不整段改 style —— 按钮可能已有 inline 样式（位置/颜色），覆盖会破坏布局。
      const urgency = badgeUrgency(sel)
      for (const el of nodes) {
        if (on) {
          el.setAttribute('data-badge', '1')
          el.setAttribute('data-badge-urgency', urgency)
        } else {
          el.removeAttribute('data-badge')
          el.removeAttribute('data-badge-urgency')
        }
      }
    }
    put('bounty', b.bounty)
    put('party', b.party)
    put('craft', craft)
    put('bag', bagFull)
  }

  private render(): void {
    const v = this.last
    if (!v) return
    this.body.innerHTML = this.tab === 'char' ? this.renderChar(v)
      : this.tab === 'bag' ? this.renderBag(v)
        : this.tab === 'shop' ? this.renderShop(v)
          : this.tab === 'bounty' ? this.renderBounty(v)
            : this.tab === 'travel' ? this.renderTravel(v)
              : this.tab === 'craft' ? this.renderCraft(v)
            : this.tab === 'party' ? this.renderParty(v)
              : this.tab === 'sys' ? this.renderSys()
                : this.renderSkill(v)
  }

  /**
   * 组队页。两块：队伍现状 + 房间里还能拉谁。
   *
   * 不做「附近的人」筛选：房间上限 20 人，全列出来也就二十行，
   * 而按距离筛会让「他明明在那儿，名单里却没有」变成一个要解释的问题。
   */
  private renderParty(v: MenuView): string {
    const nameOf = (id: string): string => (
      id === v.myId ? v.nickname : (v.others.find((o) => o.id === id)?.nickname ?? '（已离开）')
    )
    const head = `<h3>组队</h3>`
      + `<p class="sub">同队一起打怪，经验按 ${PARTY_TOTAL_MUL} 倍总量分配；`
      + `离得太远（${PARTY_SHARE_RANGE} 以上）或者躺着的不算</p>`
      + `<p class="sub">以一只${esc(MOBS.zhuyeqing.name)}（${MOBS.zhuyeqing.exp} 经验）为例：`
      + `${esc(partySharePreview(MOBS.zhuyeqing.exp, 2).text)}</p>`
      + (catalogEntryVisible('social') ? `<p class="sub">${esc(menuCatalogLine('social', v.others.length, Date.now()))}</p>` : '')
      + (catalogEntryVisible('misc') ? `<p class="sub">${esc(menuCatalogLine('misc', v.others.length, Date.now()))}</p>` : '')

    const invite = v.invitedBy
      ? `<div class="row"><span class="k">${esc(nameOf(v.invitedBy))}</span>`
        + `<span class="v">邀请</span><span class="d">邀你组队`
        + `<button type="button" class="mini" data-party-accept="1">接受</button>`
        + `<button type="button" class="mini" data-party-decline="1">拒绝</button>`
        + `</span></div>`
      : ''

    const mine = v.party.length > 0
      ? v.party.map((id, i) => `<div class="row">`
        + `<span class="k">${i === 0 ? '队长' : '队员'}</span>`
        + `<span class="v">${esc(nameOf(id))}</span>`
        + `<span class="d">${id === v.myId ? '（你）' : ''}</span></div>`).join('')
        + `<div class="row"><span class="k"></span><span class="v"></span>`
        + `<span class="d"><button type="button" class="mini" data-party-leave="1">`
        + `退出队伍</button></span></div>`
      : `<div class="row"><span class="d">${esc(emptyListCopy('partyNone'))}</span></div>`

    const canInvite = v.party.length === 0 || v.party.length < PARTY_MAX
    // 榜与「能拉谁」是同一张名单：按等级、同级按击杀排一遍就是排行榜，
    // 不为它另开一块 UI —— 玩家看别人的时候本来就在这一页
    const ranked = rankPlayers([
      ...v.others,
      { id: v.myId, nickname: v.nickname, cls: v.cls, level: v.level, kills: v.stats.kills },
    ])
    const list = ranked.map((o, i) => {
      const crown = i === 0 ? '榜首 ' : ''
      const head2 = `<div class="row"><span class="k">${crown}${esc(o.nickname)}</span>`
        + `<span class="v">Lv.${o.level}</span>`
        + `<span class="d">${esc(classNameOf(o.cls))}　杀 ${o.kills}`
      // 自己那一行不给按钮：既不能邀请自己，也不能和自己切磋
      if (o.id === v.myId) return `${head2}　（你）</span></div>`
      const already = v.party.includes(o.id)
      return head2
        + (already
          ? '　已在队里'
          : `<button type="button" class="mini" data-invite="${esc(o.id)}"`
            + `${canInvite ? '' : ` disabled title="${esc(inviteBlockReason(v.party.length, PARTY_MAX))}"`}>邀请</button>`)
        + `<button type="button" class="mini" data-duel="${esc(o.id)}"`
        + `${v.duelFoe === null ? '' : ` disabled title="${esc(duelBlockReason(nameOf(v.duelFoe)))}"`}>切磋</button>`
        + `</span></div>`
    }).join('')

    // 切磋那一块跟着组队页走，不另开标签 —— 两件事的对象都是「房间里的另一个人」
    const duelInvite = v.duelInvitedBy
      ? `<div class="row"><span class="k">${esc(nameOf(v.duelInvitedBy))}</span>`
        + `<span class="v">邀战</span><span class="d">邀你切磋`
        + `<button type="button" class="mini" data-duel-accept="1">应战</button>`
        + `<button type="button" class="mini" data-duel-decline="1">婉拒</button>`
        + `</span></div>`
      : ''
    const duelNow = v.duelFoe
      ? `<div class="row"><span class="k">切磋中</span>`
        + `<span class="v">${esc(nameOf(v.duelFoe))}</span>`
        + `<span class="d">右键点他出手`
        + `<button type="button" class="mini" data-duel-leave="1">收手</button>`
        + `</span></div>`
      : ''

    return head + invite
      + `<h3 style="margin-top:10px">我的队伍（上限 ${PARTY_MAX} 人）</h3>${mine}`
      + `<h3 style="margin-top:14px">切磋</h3>`
      + duelInvite + duelNow
      + (v.duelFoe || v.duelInvitedBy
        ? ''
        : `<div class="row"><span class="d">在下面的名单里向人邀战。`
          + `打不死人，结束后双方回到开打时的血</span></div>`)
      + `<h3 style="margin-top:14px">房间里的人（按等级、同级按击杀排）</h3>${list}`
      + `<div class="note">队伍不进存档：成员只在这一次连接里有效，断线重连后要重新组。</div>`
  }

  /**
   * 打造页。三个方子一次列全，**缺什么就把缺的那一项标红**——
   * 只写一句「材料不够」的话玩家得自己去背包一样一样数。
   */
  private renderCraft(v: MenuView): string {
    // 三个方子逐条读太慢，先把「现在到底能不能造」压成一行
    const sum = craftSummary(v.inventory, v.wuzhu, v.level, v.nearSmith)
    const head = `<h3>打造</h3>`
      + `<p class="sub">共 ${sum.total} 个方子：可造 ${sum.craftable}`
      + ` · 等级未到 ${sum.levelLocked} · 缺料 ${sum.shortMaterials}`
      + ` · 缺钱 ${sum.shortMoney}</p>`
    // 与页头摘要同一把尺：坏数量不计入，卡片数字不会和「缺料 N」打架
    const have = (id: string): number => inventoryCountOf(v.inventory, id)

    const rows = RECIPES.map((r) => {
      const def = EQUIPS[r.out]!
      const lvOk = v.level >= r.level
      const costs = r.costs.map((c) => {
        const n = have(c.itemId)
        const ok = n >= c.count
        const src = craftSourceHint(c.itemId)
        return `<span class="${ok ? '' : 'lack'}">${esc(itemName(c.itemId))}`
          + ` ${n}/${c.count}${src ? `（${esc(src)}）` : ''}</span>`
      }).join('　')
      const moneyOk = v.wuzhu >= r.wuzhu
      const ok = lvOk && moneyOk && r.costs.every((c) => have(c.itemId) >= c.count)
      const lack = r.costs.filter((c) => have(c.itemId) < c.count).map((c) => itemName(c.itemId))
      const bonus = Object.entries(def.bonus)
        .map(([k, n]) => `${ATTR_NAME[k] ?? k} +${n as number}`).join('　')
      return `<div class="card">`
        + `<div class="name${lvOk ? '' : ' locked'}">${esc(itemName(r.out))}`
        + `<span class="lv">　${r.level} 级 · ${PART_NAME[def.part]}</span></div>`
        + `<div class="row"><span class="k">加成</span><span class="v"></span>`
        + `<span class="d">${bonus}</span></div>`
        + `<div class="row"><span class="k">材料</span><span class="v"></span>`
        + `<span class="d">${costs}</span></div>`
        + `<div class="row"><span class="k">工钱</span>`
        + `<span class="v">${r.wuzhu}</span>`
        + `<span class="d${moneyOk ? '' : ' lack'}">你有 ${v.wuzhu}`
        + `<button type="button" class="mini" data-craft="${r.out}"`
        + `${ok && v.nearSmith ? '' : ` disabled title="${esc(craftBlockReason({
          nearSmith: v.nearSmith, level: v.level, needLevel: r.level,
          wuzhu: v.wuzhu, needWuzhu: r.wuzhu, lack,
        }))}"`}>打造</button></span></div>`
        + `</div>`
    }).join('')

    return head
      + (v.nearSmith
        ? `<p class="sub">${esc(SMITH.title)} · ${esc(SMITH.name)}</p>`
        : `<div class="note">要走到中心村东南的铁匠炉前才能打造。</div>`)
      + rows
      + `<div class="note">造物货郎不卖也不收：材料从外面几带采回来、`
      + `钱从打怪来，换一件买不到的东西。每个方子都要第四带的赤铁矿。</div>`
  }

  /**
   * 驿站页。九座一次列全，按离中心村由近到远排 —— 读下来就是「由内往外」。
   *
   * **没踏勘过的也列出来，只是点不动**，而且写清楚它在哪个方位。
   * 藏起来的话玩家不知道世界上还有这几座；列出来它就同时是一张待办清单。
   * 这和悬赏页「手上有一张就不列全表」的取舍相反，因为两者的失败代价不同：
   * 点一张接不了的悬赏是白跑一趟，而看见一座没去过的驿站是一条线索。
   */
  private renderTravel(v: MenuView): string {
    // 页首一眼看出走了几座：下面那张九行清单要逐行数「还没到过」才知道进度
    const routeLine = regionRouteLine(v.selfX, v.selfY)
    const todayLine = regionTodayLine(v.selfX, v.selfY, v.visited, Date.now())
    const head = `<h3>驿站</h3>`
      + `<p class="sub">${esc(travelSummary(v.visited).text)}</p>`
      + `<p class="sub">${esc(travelNextHint(v.visited, v.selfX, v.selfY))}</p>`
      + (routeLine ? `<p class="sub">${esc(routeLine)}</p>` : '')
      + (todayLine ? `<p class="sub">${esc(todayLine)}</p>` : '')
      + `<p class="sub">${esc(creekStationLine(v.visited))}</p>`
      + (catalogEntryVisible('world') ? `<p class="sub">${esc(menuCatalogLine('world', v.visited.length, Date.now()))}</p>` : '')
    if (!v.atStation) {
      return head
        + `<div class="note">要站在驿站碑前才能发车。碑上挑着一面黄幡，`
        + `中心村东边就有一座，两条地带边界上各有四座。</div>`
        + this.stationRows(v)
    }
    const prep = travelZonePrepLine(v.atStation)
    return head
      + `<p class="sub">脚下：${esc(v.atStation.name)}</p>`
      + (prep ? `<p class="sub">${esc(prep)}</p>` : '')
      + stationFootLines(v.atStation.id).map((l) => `<p class="sub">${esc(l)}</p>`).join('')
      + this.stationRows(v)
      + `<div class="note">走到碑跟前就算踏勘过，此后可从任一驿站直达。`
      + `车费看目的地在哪一带：溪谷 30、古迹 60 五铢。</div>`
  }

  private stationRows(v: MenuView): string {
    return [...WAYSTATIONS]
      .sort((a, b) => distFromVillage(a) - distFromVillage(b))
      .map((w) => {
        const here = v.atStation?.id === w.id
        const known = v.visited.includes(w.id)
        const afford = v.wuzhu >= w.fee
        const ok = !!v.atStation && !here && known && afford
        const why = here ? '你在这儿'
          : !known ? '还没到过'
            : !afford ? `五铢不够（要 ${w.fee}）`
              : w.fee > 0 ? `车费 ${w.fee} 五铢` : '免费'
        return `<div class="row wide"><span class="k">${esc(w.name)}</span>`
          + `<span class="v">${Math.round(distFromVillage(w))}</span>`
          + `<span class="d${known ? '' : ' off'}">${why}`
          + `<button type="button" class="mini" data-travel="${w.id}"`
          + `${ok ? '' : ` disabled title="${esc(travelBlockReason({
            atStation: !!v.atStation, here, known, afford, fee: w.fee,
          }))}"`}>发车</button></span></div>`
      }).join('')
  }

  /**
   * 悬赏页。**手上有一张时只显示那一张**，不列全表——列出来的话玩家会去点
   * 另一张，然后收到一句「已有一张」，那是白跑一趟的交互。
   */
  private renderBounty(v: MenuView): string {
    // 八张悬赏逐行读太慢，页首先说哪张单位收益最高（来自 questView 的排名）
    const best = bountyBestLine(v.level)
    const storyToday = storyTodayHeadLine(v.storyClaimed, Date.now())
    const head = `<h3>悬赏木牌</h3>`
      + (best ? `<p class="sub">${esc(best)}</p>` : '')
      + storyChapterRewardLines(v.storyClaimed).map((l) => `<p class="sub">${esc(l)}</p>`).join('')
      + (storyToday ? `<p class="sub">${esc(storyToday)}</p>` : '')

    if (v.bounty) {
      const def = bountyOf(v.bounty.id)
      if (!def) return head + `<div class="note">这张悬赏已经撤了。</div>`
      const done = bountyDone(v.bounty)
      return head
        + `<p class="sub">手上这一张：${esc(def.title)}</p>`
        + row(
          bountyTargetName(def),
          `${v.bounty.killed} / ${def.need}`,
          done
            ? '已够数，回木牌前交差'
            : `还差 ${def.need - v.bounty.killed} ${bountyUnit(def)}`,
          !done,
        )
        + row('赏', `${def.wuzhu} 五铢`, `另加 ${def.exp} 经验`)
        + `<div class="row"><span class="k"></span><span class="v"></span>`
        + `<span class="d"><button type="button" class="mini" data-claim="1"`
        + `${done && v.nearBoard ? '' : ` disabled title="${esc(bountyClaimBlockReason(done, v.nearBoard))}"`}>交差</button></span></div>`
        + (v.nearBoard ? '' : `<div class="note">要回中心村的悬赏木牌前才能交差。</div>`)
    }

    const rows = Object.values(BOUNTIES).map((b) => {
      const ok = v.level >= b.level && v.nearBoard
      // 报酬整句放进可伸缩的 .d 列：.v 只有 3.5em，塞「90 五铢 · 60 经验」
      // 会折成几行、把这一行的按钮挤出面板。.v 留空由 .d 一句话说完。
      return `<div class="row"><span class="k">${esc(b.title)}</span>`
        + `<span class="v"></span>`
        + `<span class="d">${esc(bountyRewardText(b))}　`
        + `${esc(bountyTargetName(b))} ×${b.need}　${b.level} 级`
        + `<button type="button" class="mini" data-take="${b.id}"`
        + `${ok ? '' : ` disabled title="${esc(bountyTakeBlockReason(v.level, b.level, v.nearBoard))}"`}>`
        + `接下</button></span></div>`
    }).join('')

    const summary = bountySummary(v.level, false)
    return head
      + `<p class="sub">一次只能接一张。赏金另加经验，打完回木牌前交差</p>`
      + (summary ? `<p class="sub">${esc(summary)}</p>` : '')
      + rows
      + (v.nearBoard
        ? `<div class="note">悬赏是「顺手多拿一份」，不是唯一的收入 ——`
          + `路上掉的东西照样归你。</div>`
        : `<div class="note">要走到中心村的悬赏木牌前才能接。木牌在出生点正西，`
          + `茅顶那块贴满告示的板子。</div>`)
  }

  /**
   * 设置页。三项都是「装上了才发现必须能关」的东西：音效默认出声而没有静音
   * 开关；小地图占着右上角一块，小窗口下挺挤；被打时的屏幕震动连着打十分钟
   * 是会晕的。
   */
  private renderSys(): string {
    const s = this.settings
    const pct = (v: number): string => `${Math.round(v * 100)}%`
    // 全屏那一行放在最上面：这是「被浏览器 UI 挡住」时第一个要找的东西
    const full = fullscreenSupported()
      ? `<div class="row"><span class="k">全屏</span>`
        + `<span class="v">${this.isFullscreen ? '开' : '关'}</span><span class="d">`
        + `<button type="button" class="mini" data-fullscreen="1">`
        + `${this.isFullscreen ? '退出全屏' : '进入全屏'}</button>`
        + `　挡住画面的地址栏会一起收起</span></div>`
      : `<div class="row"><span class="k">全屏</span><span class="v">—</span>`
        + `<span class="d off">这个浏览器不支持（iPhone 上的 Safari 就不支持）。`
        + `控件已经按刘海与底部横条自动避让</span></div>`

    return `<h3>设置</h3><p class="sub">存在本机，换浏览器要重设</p>`
      + full
      + `<div class="row"><span class="k">音量</span>`
      + `<span class="v" data-volume-label>${volumeLabel(s.volume)}</span><span class="d">`
      + `<input type="range" data-set="volume" min="0" max="100" value="${Math.round(s.volume * 100)}" />`
      + `</span></div>`
      + `<div class="row"><span class="k">小地图</span>`
      + `<span class="v">${s.minimap ? '开' : '关'}</span><span class="d">`
      + `<input type="checkbox" data-set="minimap"${s.minimap ? ' checked' : ''} />`
      + `</span></div>`
      + `<div class="row"><span class="k">屏幕震动</span>`
      + `<span class="v">${s.shake ? '开' : '关'}</span><span class="d">`
      + `<input type="checkbox" data-set="shake"${s.shake ? ' checked' : ''} />`
      + `</span></div>`
      + hudPrefsToggleRows(this.hudPrefs).map((r) => `<div class="row"><span class="k">${r.label}</span>`
        + `<span class="v">${r.on ? '开' : '关'}</span><span class="d">`
        + `<input type="checkbox" data-hud="${r.key}"${r.on ? ' checked' : ''} />`
        + `</span></div>`).join('')
      + `<div class="note">默认：音量 ${pct(DEFAULT_SETTINGS.volume)}、小地图开、震动开。`
      + `伤害统计开、帧率显示关。`
      + `音量拉到 0 就完全静音，也不再播放声音。<br />`
      + `${noZoomNote()}</div>`
  }

  /**
   * 货郎摊。两半：上面是他卖的，下面是他收的（直接列你背包里卖得掉的格子）。
   *
   * 「他收什么」不另列一张目录 —— 玩家真正要问的是「我这一背包里哪些能换钱」，
   * 而那正好是背包与 BUYBACK 的交集。列目录的话玩家还得自己对一遍。
   */
  private renderShop(v: MenuView): string {
    // 单价是一串数字，玩家还得心算「我这点钱够买几瓶药」；这行从 STOCK 现算
    const power = shopBuyPowerLine(v.wuzhu, 'jinchuangyao')
    // 攒钱目标：下一件买不起的货还差多久，进账是估算（文案里写明）
    const savings = shopSavingsLine(v.wuzhu)
    const head = `<h3>${esc(MERCHANT.title)} · ${esc(MERCHANT.name)}</h3>`
      + `<p class="sub">五铢 ${v.wuzhu}${power ? ` · ${esc(power)}` : ''}</p>`
      + (savings ? `<p class="sub">${esc(savings)}</p>` : '')
    if (!v.nearMerchant) {
      return head + `<div class="note">走到中心村的货郎摊前才能交易。`
        + `摊子在出生点正北两间屋中间，红篷子那个。</div>`
    }

    const buys = Object.entries(STOCK).map(([id, price]) => {
      const afford = v.wuzhu >= price
      const tip = itemTip(id)
      return `<div class="row"><span class="k"${tip ? ` title="${tip}"` : ''}>`
        + `${esc(itemName(id as never))}`
        + `（已有 ${ownedCount(v.inventory, id as never)}）</span>`
        + `<span class="v">${price}</span>`
        + `<span class="d">`
        + `<button type="button" class="mini" data-buy="${id}" data-count="1"`
        + `${afford ? '' : ` disabled title="${esc(buyBlockReason(v.wuzhu, price, 1))}"`}>买 1</button>`
        + `<button type="button" class="mini" data-buy="${id}" data-count="5"`
        + `${v.wuzhu >= price * 5 ? '' : ` disabled title="${esc(buyBlockReason(v.wuzhu, price, 5))}"`}>买 5</button>`
        + `</span></div>`
    }).join('')

    // 按收购价从高到低；data-sell 仍用背包下标，卖出的是原来那一格
    const sellRows = sellRowOrder(v.inventory)
    const sells = sellRows.map((i) => {
      const s = v.inventory[i]!
      const price = BUYBACK[s.itemId]
      if (price === undefined) return ''
      // 卖出再买回的差额挂在按钮上：不占一行的位置，手滑前 hover 能看到
      const warn = shopResaleLine(s.itemId)
      const tip = warn ? ` title="${esc(warn)}"` : ''
      return `<div class="row"><span class="k">${esc(itemName(s.itemId))} ×${s.count}</span>`
        + `<span class="v">${price}</span>`
        + `<span class="d">`
        + `<button type="button" class="mini" data-sell="${i}" data-count="1"${tip}>卖 1</button>`
        + `<button type="button" class="mini" data-sell="${i}" data-count="${s.count}"${tip}>`
        + `卖全部（${price * s.count}）</button>`
        + `</span></div>`
    }).filter(Boolean).join('')

    return head
      + `<h3 style="margin-top:6px">${esc(sectionTitle('他卖', Object.keys(STOCK).length))}</h3>${buys}`
      + `<h3 style="margin-top:14px">${esc(sectionTitle('他收', sellRows.length))}</h3>`
      + `<p class="sub">背包里这些全卖掉，可得 ${liquidationValue(v.inventory)} 五铢</p>`
      + (sells || `<div class="row"><span class="d">${esc(emptyListCopy('sellNone'))}</span></div>`)
      + `<div class="note">价钱是本作自己定的：一只竹叶青平均能得约 25 五铢，`
      + `金创药 30 —— 「打一只怪够买一瓶药」是这套定价想表达的唯一关系。</div>`
  }

  private renderChar(v: MenuView): string {
    const c = CLASSES[v.cls]
    const gear = equipBonus(v.equipped)
    const a: Attrs = sumAttrs(attrsOf(v.cls, v.level), gear)
    const main = mainAttrOf(v.cls)
    // 非主属性恒为 0：本职业没有那一路的招式，显示成「不吃这条」而不是一个摆设数字
    const wuliD = main === 'wuli' ? `物理伤害 ${a.wuli}` : '本职业无物理招式'
    const zhiliD = main === 'zhili' ? `法术伤害 ${a.zhili}` : '本职业无法术招式'

    // 属性一律显示**含装备**的总值，括号里标出装备贡献了多少 ——
    // 只显示基础值的话，玩家换了装备看不出面板哪里变了
    const plus = (n: number): string => (n > 0 ? `（+${n}）` : '')
    // 三位 NPC 的江湖读数。目录没到货前是空串，整段就不画，页面不会先空后跳
    const readouts = npcReadoutSummary(Date.now())
    return `<h3>${esc(c.name)} · ${esc(v.nickname)}　Lv.${v.level}</h3>`
      + `<p class="sub">生命 ${v.hp} / ${v.maxHp}　经验 ${v.exp} / ${v.expNext}　五铢 ${v.wuzhu}</p>`
      + row('武力', `${a.wuli}${plus(gear.wuli)}`, wuliD, main !== 'wuli')
      + row('智力', `${a.zhili}${plus(gear.zhili)}`, zhiliD, main !== 'zhili')
      + row('体质', `${a.tizhi}${plus(gear.tizhi)}`, `生命上限 ${maxHpOf(a)}`)
      + row('敏捷', `${a.minjie}${plus(gear.minjie)}`, `攻速间隔 ${attackCdOf(a)}s`)
      + `<h3 style="margin-top:14px">${esc(sectionTitle('当前状态', statusRows(v.statuses).length))}</h3>`
      + renderStatuses(v.statuses)
      + `<h3 style="margin-top:14px">${esc(sectionTitle('装备',
        EQUIP_PARTS.filter((p) => v.equipped[p] !== null).length, EQUIP_PARTS.length))}</h3>`
      + this.renderGear(v)
      + `<h3 style="margin-top:14px">战绩</h3>`
      + statsLines(v.stats).map((r) => row(r.label, r.value, r.desc, r.off)).join('')
      + this.renderAchievements(v)
      + (readouts
        ? `<h3 style="margin-top:14px">江湖读数</h3><p class="sub">${esc(readouts)}</p>`
        : '')
      + `<div class="note">移速 ${c.speed}　普攻射程 ${attackRangeOf(v.cls)}`
      + `　—— 这两项来自职业，不由属性决定<br />`
      + `属性由系统按职业固定分配，不能加点（照官方《人物属性》页的规则）</div>`
  }

  /**
   * 成就。挂在人物页战绩那一块下面，**不另开一页**：它读的就是战绩那四个数
   * 加等级与踏勘，和那一块是同一件事的两种读法（一个是流量，一个是节点）。
   *
   * **未达成的也列出来，而且带进度**：藏起来的话玩家不知道还有什么可做，
   * 而「差多少」比「有没有」有用得多 —— 这和驿站页、全屏地图的取舍一致。
   */
  private renderAchievements(v: MenuView): string {
    const inp = { level: v.level, stats: v.stats, visited: v.visited }
    const c = achieveCount(inp)
    // 十几行成就逐条铺开，但「下一条追什么」得让玩家自己找。这行来自
    // shared/achieveGuide，判据与下面那张表同源；坏输入/全达成时不占空行。
    const hint = achieveHint(inp)
    const rows = ACHIEVEMENTS.map((a) => {
      const p = a.progress(inp)
      const done = p.got >= p.need
      return `<div class="row"><span class="k">${done ? '✓' : '　'} ${esc(a.name)}</span>`
        + `<span class="v">${Math.min(p.got, p.need)} / ${p.need}</span>`
        + `<span class="d${done ? '' : ' off'}">${esc(a.desc)}</span></div>`
    }).join('')
    return `<h3 style="margin-top:14px">成就　${c.got} / ${c.all}</h3>`
      + (hint.text ? `<p class="sub">${esc(hint.text)}（${hint.got}/${hint.need}）</p>` : '')
      + rows
  }

  /** 三个部位一行一个。空着的也列出来 —— 位置固定才看得出「还缺什么」 */
  private renderGear(v: MenuView): string {
    // 三个部位共用一把背包闸：脱下的装备要占一格，满包时哪一件都脱不下来
    const unequipReason = unequipBlockReason(v.inventory.length, INVENTORY_SLOTS)
    return EQUIP_PARTS.map((part) => {
      const id = v.equipped[part]
      if (id === null) {
        return `<div class="row"><span class="k">${PART_NAME[part]}</span>`
          + `<span class="v">—</span><span class="d off">空着</span></div>`
      }
      const def = equipOf(id)
      const bonus = def
        ? Object.entries(def.bonus).map(([k, n]) => `${ATTR_NAME[k] ?? k} +${n}`).join('　')
        : ''
      return `<div class="row"><span class="k">${PART_NAME[part]}</span>`
        + `<span class="v">${esc(itemName(id))}</span>`
        + `<span class="d">${bonus}`
        + `<button type="button" class="mini" data-unequip="${part}"`
        + `${unequipReason ? ` disabled title="${esc(unequipReason)}"` : ''}>卸下</button>`
        + `</span></div>`
    }).join('')
  }

  private renderBag(v: MenuView): string {
    const cells: string[] = []
    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      const s = v.inventory[i]
      if (!s) {
        cells.push(`<button type="button" disabled>${i + 1}. —</button>`)
        continue
      }
      // 装备走 data-equip（穿上），消耗品走 data-slot（使用）。
      // 两者都是「点这一格」，但发的是不同的消息，所以分成两个属性
      const def = equipOf(s.itemId)
      if (def) {
        const locked = v.level < def.level
        const tip = itemTip(s.itemId)
        // 穿上会替下身上同部位的那件：差值挂在 title 上，不占格子的位置
        const wornId = v.equipped[def.part]
        const cmp = esc(equipCompareLine(def, wornId === null ? null : equipOf(wornId),
          (k: string) => ATTR_NAME[k] ?? k))
        const hint = [cmp, tip].filter(Boolean).join(' · ')
        cells.push(
          `<button type="button" data-equip="${i}"${locked ? ' disabled' : ''}`
          + `${locked ? ` title="${esc(equipBlockReason(v.level, def.level))}"` : hint ? ` title="${hint}"` : ''}>`
          + `${i + 1}. ${esc(itemName(s.itemId))}`
          + `${locked ? `（${def.level} 级）` : '　[穿]'}</button>`,
        )
        continue
      }
      const kind = itemKindOf(s.itemId)
      const usable = kind === 'consumable'
      const tip = itemTip(s.itemId)
      cells.push(
        `<button type="button" data-slot="${i}"${usable ? '' : ' disabled'}`
        + `${usable ? (tip ? ` title="${tip}"` : '') : ` title="${esc(useBlockReason(kind))}"`}>`
        + `${i + 1}. ${esc(itemName(s.itemId))} ×${s.count}</button>`,
      )
    }
    // 占用与分类一眼可见：满包之前该知道，而不是等东西掉在地上收不进来
    const sum = inventorySummary(v.inventory, v.level)
    const fill = bagFillState(sum)
    return `<h3>背包</h3><p class="sub">五铢 ${v.wuzhu}（货币不占格子）　`
      + `占用 ${sum.used}/${sum.total}：消耗品 ${sum.consumables} · 装备 ${sum.equips}`
      + ` · 材料 ${sum.materials}`
      + `${sum.locked > 0 ? ` · 等级不足 ${sum.locked}` : ''}</p>`
      + `<p class="sub">${esc(bagSellEstimateLine(v.inventory))}</p>`
      + (fill.text ? `<div class="note">${esc(fill.text)}</div>` : '')
      + (v.inventory.length === 0
        ? `<div class="note">${esc(emptyListCopy('bagNone'))}</div>`
        : '')
      + `<div class="slots">${cells.join('')}</div>`
      + `<div class="note">点消耗品即使用（也可以按 D 直接喝金创药），点装备即穿上。`
      + `材料与秘籍只能放着或卖给货郎。</div>`
  }

  private renderSkill(v: MenuView): string {
    const c = CLASSES[v.cls]
    const learned: string[] = []
    const locked: string[] = []
    c.moves.forEach((m, i) => {
      const html = this.card(m, String(i + 1), v.level)
      if (m.level <= v.level) learned.push(html)
      else locked.push(html)
    })
    // 下一招直接写在开头：玩家最想知道的是「还要练几级」，而不是翻到未解锁区数
    const next = nextUnlockOf(v.cls, v.level)
    const nextText = next === null
      ? '全部招式已解锁'
      : `下一招 Lv.${next.level}《${esc(next.name)}》（第 ${next.slot} 格）`
    return `<h3>${esc(c.name)} 的招式</h3>`
      + `<p class="sub">共 ${c.moves.length} 招，已学 ${learned.length} 招。`
      + `${nextText}。招式按等级解锁，级别照官方资料站</p>`
      + this.card(c.attack, '右键', v.level)
      + learned.join('')
      + (locked.length > 0
        ? `<div class="note" style="margin:10px 0 6px">未解锁</div>${locked.join('')}`
        : '')
  }

  private card(m: MoveDef, key: string, level: number): string {
    const d = describeSpec(m.spec)
    const power = 'dmgType' in m.spec
      ? (m.spec.dmgType === 'phys' ? '伤害吃武力' : '伤害吃智力')
      : '不吃属性'
    const lines = [
      `官方 ${m.official.level} 级`
      + (m.official.range === null ? '，官方未公布距离' : `，官方距离 ${m.official.range}`),
      `${d.proto}　${d.range}`,
      m.cd > 0 ? `冷却 ${m.cd} 秒　${power}` : power,
      // 蓄气单独列一行：阴阳士每一招都蓄气，这是它的职业特征
      ...(castHint(m) ? [castHint(m)!] : []),
      ...d.extra,
    ]
    const isLocked = m.level > level
    if (isLocked) lines.push(`未解锁 —— ${m.level} 级学会`)
    return `<div class="card"><div class="name${isLocked ? ' locked' : ''}">`
      + `[${key}] ${esc(m.name)}</div>`
      + lines.map((l) => `<div class="d" style="color:#8b90a0">${l}</div>`).join('')
      + `</div>`
  }
}
