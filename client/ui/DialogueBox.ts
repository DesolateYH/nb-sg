import type { Keys } from '../input/Keys'
import type { DialogueAction, DialogueCtx, DialogueState } from './dialogueSession'
import { act, leaveTalk, openTalk } from './dialogueSession'

export interface DialogueBoxHooks {
  /** 交易/打造/悬赏动作要打开对应菜单页 */
  onOpenMenu: (tab: 'shop' | 'craft' | 'bounty') => void
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string
  ))
}

/**
 * NPC 对话框。DOM 覆盖层（和菜单/聊天同一层级），不吃 Phaser 输入。
 * 文案与分支由 dialogueSession 现算，这里只管显示与点击。
 */
export class DialogueBox {
  private el: HTMLElement
  private body: HTMLElement
  private actions: HTMLElement
  private closeBtn: HTMLButtonElement
  private state: DialogueState | null = null
  private ctx: DialogueCtx = { level: 1, talks: 0, tick: 0 }
  private listeners = new AbortController()

  constructor(private keys: Keys, private hooks: DialogueBoxHooks) {
    this.el = document.getElementById('dialogue') as HTMLElement
    this.body = document.getElementById('dialogue-body') as HTMLElement
    this.actions = document.getElementById('dialogue-actions') as HTMLElement
    this.closeBtn = document.getElementById('dialogue-close') as HTMLButtonElement

    this.closeBtn.addEventListener('click', () => this.onLeave(), { signal: this.listeners.signal })
    this.actions.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-act]')
      if (!btn) return
      this.onAction(btn.dataset.act ?? '')
    }, { signal: this.listeners.signal })
    this.el.addEventListener('keydown', (e) => {
      e.stopPropagation()
      if (e.isComposing || e.keyCode === 229) return
      if (e.key === 'Escape') this.close()
    }, { signal: this.listeners.signal })
  }

  get isOpen(): boolean { return !this.el.hidden }

  get npcId(): string | null { return this.state?.npcId ?? null }

  /** 更新外部上下文（等级/tick 会变）；已打开时只刷新动作可用性 */
  updateCtx(ctx: DialogueCtx): void {
    this.ctx = ctx
    if (this.state && this.state.phase === 'talk') this.render()
  }

  open(npcId: string, ctx: DialogueCtx): void {
    this.ctx = ctx
    const s = openTalk(npcId, ctx)
    if (!s) return
    this.state = s
    this.el.hidden = false
    this.el.dataset.phase = 'talk'
    this.keys.uiActive = true
    this.render()
    this.closeBtn.focus()
  }

  close(): void {
    if (this.el.hidden) { this.state = null; return }
    this.state = null
    this.el.hidden = true
    this.el.dataset.phase = ''
    this.keys.uiActive = false
  }

  destroy(): void {
    if (this.listeners.signal.aborted) return
    this.listeners.abort()
    this.close()
  }

  private onLeave(): void {
    if (!this.state) { this.close(); return }
    if (this.state.phase === 'leaving') { this.close(); return }
    const next = leaveTalk(this.state)
    if (!next) { this.close(); return }
    this.state = next
    this.el.dataset.phase = 'leaving'
    this.render()
  }

  private onAction(id: string): void {
    const s = this.state
    if (!s) return
    const action = s.actions.find((a) => a.id === id)
    if (!action || action.locked) return

    if (action.effect === 'close') { this.close(); return }
    if (action.effect === 'openShop') { this.close(); this.hooks.onOpenMenu('shop'); return }
    if (action.effect === 'openCraft') { this.close(); this.hooks.onOpenMenu('craft'); return }
    if (action.effect === 'openBounty') { this.close(); this.hooks.onOpenMenu('bounty'); return }

    const next = act(s, id, this.ctx)
    if (next && next !== s) {
      this.state = next
      this.render()
    }
  }

  private render(): void {
    const s = this.state
    if (!s) return
    const mood = esc(s.mood)
    const name = esc(s.name)
    const line = esc(s.line)
    const aside = s.aside ? `<p class="dialogue-aside">${esc(s.aside)}</p>` : ''
    const hint = s.hint ? `<p class="dialogue-hint">${esc(s.hint)}</p>` : ''
    const gesture = s.gesture ? `<p class="dialogue-gesture">${esc(s.gesture)}</p>` : ''
    const finish = s.finish ? `<p class="dialogue-finish">${esc(s.finish)}</p>` : ''
    const emote = s.emote ? `<span class="dialogue-emote">${esc(s.emote)}</span>` : ''
    const gaze = s.gaze ? `<span class="dialogue-gaze">${esc(s.gaze)}</span>` : ''
    const tone = s.tone ? `<span class="dialogue-tone">${esc(s.tone)}</span>` : ''
    const whisper = s.whisper ? `<p class="dialogue-whisper">（低声）${esc(s.whisper)}</p>` : ''
    const memory = s.memory ? `<p class="dialogue-memory">旧事：${esc(s.memory)}</p>` : ''
    const accent = s.accent ? `<span class="dialogue-accent">${esc(s.accent)}</span>` : ''
    const meta = (emote || gaze || tone || accent)
      ? `<div class="dialogue-meta">${emote}${gaze}${tone}${accent}</div>` : ''
    const profile = s.profile ? `<p class="dialogue-profile">${esc(s.profile)}</p>` : ''
    const preference = s.preference ? `<p class="dialogue-preference">${esc(s.preference)}</p>` : ''
    const affinity = s.affinity ? `<p class="dialogue-affinity">关系：${esc(s.affinity)}</p>` : ''
    const trust = s.trust ? `<p class="dialogue-trust">${esc(s.trust)}</p>` : ''
    const bio = s.bio ? `<p class="dialogue-bio">身世：${esc(s.bio)}</p>` : ''
    const gossip = s.gossip ? `<p class="dialogue-gossip">八卦：${esc(s.gossip)}</p>` : ''
    const relation = s.relation ? `<p class="dialogue-relation">人脉：${esc(s.relation)}</p>` : ''
    const feud = s.feud ? `<p class="dialogue-feud">仇怨：${esc(s.feud)}</p>` : ''
    const gift = s.gift ? `<p class="dialogue-gift">送礼：${esc(s.gift)}</p>` : ''
    const acquaintance = s.acquaintance ? `<p class="dialogue-acq">${esc(s.acquaintance)}</p>` : ''
    const favor = s.favor ? `<p class="dialogue-favor">${esc(s.favor)}</p>` : ''
    const badge = s.badge ? `<p class="dialogue-badge">${esc(s.badge)}</p>` : ''
    const catchphrase = s.catchphrase ? `<p class="dialogue-catchphrase">口头禅：${esc(s.catchphrase)}</p>` : ''
    const appearance = s.appearance ? `<p class="dialogue-appearance">${esc(s.appearance)}</p>` : ''
    const dialect = s.dialect ? `<p class="dialogue-dialect">${esc(s.dialect)}</p>` : ''
    const voice = s.voice ? `<p class="dialogue-voice">声纹：${esc(s.voice)}</p>` : ''
    const legacy = s.legacy ? `<p class="dialogue-legacy">传承：${esc(s.legacy)}</p>` : ''
    const regret = s.regret ? `<p class="dialogue-regret">${esc(s.regret)}</p>` : ''
    const seasonGreeting = s.seasonGreeting ? `<p class="dialogue-season">${esc(s.seasonGreeting)}</p>` : ''
    const posture = s.posture ? `<p class="dialogue-posture">${esc(s.posture)}</p>` : ''
    const fear = s.fear ? `<p class="dialogue-fear">${esc(s.fear)}</p>` : ''
    const aura = s.aura ? `<p class="dialogue-aura">${esc(s.aura)}</p>` : ''
    const nameStyle = s.nameStyle ? `<p class="dialogue-name-style">${esc(s.nameStyle)}</p>` : ''
    const height = s.height ? `<p class="dialogue-height">${esc(s.height)}</p>` : ''
    const patron = s.patron ? `<p class="dialogue-patron">${esc(s.patron)}</p>` : ''
    const clothing = s.clothing ? `<p class="dialogue-clothing">${esc(s.clothing)}</p>` : ''
    const attitude = s.attitude ? `<p class="dialogue-attitude">${esc(s.attitude)}</p>` : ''
    const secret = s.secret ? `<p class="dialogue-secret">暗号：${esc(s.secret)}</p>` : ''
    const friends = s.friends ? `<p class="dialogue-friends">${esc(s.friends)}</p>` : ''
    const gates = s.gates ? `<p class="dialogue-gates">信任解锁：${esc(s.gates)}</p>` : ''
    const bond = s.bond ? `<p class="dialogue-bond">${esc(s.bond)}</p>` : ''
    const scar = s.scar ? `<p class="dialogue-scar">伤疤：${esc(s.scar)}</p>` : ''
    const home = s.home ? `<p class="dialogue-home">居所：${esc(s.home)}</p>` : ''
    const hobby = s.hobby ? `<p class="dialogue-hobby">${esc(s.hobby)}</p>` : ''
    const pet = s.pet ? `<p class="dialogue-pet">伙伴：${esc(s.pet)}</p>` : ''
    const voiceTone = s.voiceTone ? `<p class="dialogue-voice-tone">嗓音：${esc(s.voiceTone)}</p>` : ''
    const habit = s.habit ? `<p class="dialogue-habit">${esc(s.habit)}</p>` : ''
    const portrait = s.portrait ? `<p class="dialogue-portrait">画像：${esc(s.portrait)}</p>` : ''
    const pose = s.pose ? `<p class="dialogue-pose">招牌：${esc(s.pose)}</p>` : ''
    const collection = s.collection ? `<p class="dialogue-collection">收藏：${esc(s.collection)}</p>` : ''
    const hairStyle = s.hairStyle ? `<p class="dialogue-hair">发型：${esc(s.hairStyle)}</p>` : ''
    const mentor = s.mentor ? `<p class="dialogue-mentor">师承：${esc(s.mentor)}</p>` : ''
    const family = s.family ? `<p class="dialogue-family">家眷：${esc(s.family)}</p>` : ''
    const mount = s.mount ? `<p class="dialogue-mount">坐骑：${esc(s.mount)}</p>` : ''
    const facialHair = s.facialHair ? `<p class="dialogue-facial">面相：${esc(s.facialHair)}</p>` : ''
    const title = s.title ? `<p class="dialogue-title-line">称号：${esc(s.title)}</p>` : ''
    const motto = s.motto ? `<p class="dialogue-motto">${esc(s.motto)}</p>` : ''
    const enemy = s.enemy ? `<p class="dialogue-enemy">对头：${esc(s.enemy)}</p>` : ''
    const disciple = s.disciple ? `<p class="dialogue-disciple">门下：${esc(s.disciple)}</p>` : ''
    const eye = s.eye ? `<p class="dialogue-eye">${esc(s.eye)}</p>` : ''
    const trait = s.trait ? `<p class="dialogue-trait">特质：${esc(s.trait)}</p>` : ''
    const scent = s.scent ? `<p class="dialogue-scent">气味：${esc(s.scent)}</p>` : ''
    const silhouette = s.silhouette ? `<p class="dialogue-silhouette">轮廓：${esc(s.silhouette)}</p>` : ''
    const tattoo = s.tattoo ? `<p class="dialogue-tattoo">纹身：${esc(s.tattoo)}</p>` : ''
    const birthmark = s.birthmark ? `<p class="dialogue-birthmark">胎记：${esc(s.birthmark)}</p>` : ''
    const recommend = s.recommend ? `<p class="dialogue-recommend">举荐：${esc(s.recommend)}</p>` : ''
    const moodReason = s.moodReason ? `<p class="dialogue-mood-reason">心情：${esc(s.moodReason)}</p>` : ''
    const dream = s.dream ? `<p class="dialogue-dream">梦想：${esc(s.dream)}</p>` : ''
    const remark = s.remark ? `<p class="dialogue-remark">口碑：${esc(s.remark)}</p>` : ''
    const reunion = s.reunion ? `<p class="dialogue-reunion">重逢：${esc(s.reunion)}</p>` : ''
    const age = s.age ? `<p class="dialogue-age">年岁：${esc(s.age)}</p>` : ''
    const secretPast = s.secretPast ? `<p class="dialogue-secret-past">旧事：${esc(s.secretPast)}</p>` : ''
    const gossipDigest = s.gossipDigest ? `<p class="dialogue-gossip-digest">风评：${esc(s.gossipDigest)}</p>` : ''
    const rumorSummary = s.rumorSummary ? `<p class="dialogue-rumor-summary">传闻：${esc(s.rumorSummary)}</p>` : ''
    const omen = s.omen ? `<p class="dialogue-omen">兆头：${esc(s.omen)}</p>` : ''
    const habitualPlace = s.habitualPlace ? `<p class="dialogue-hplace">常去：${esc(s.habitualPlace)}</p>` : ''
    const travelPlan = s.travelPlan ? `<p class="dialogue-travel-plan">行程：${esc(s.travelPlan)}</p>` : ''
    const presenceHintEl = s.presenceHint ? `<p class="dialogue-presence">在地：${esc(s.presenceHint)}</p>` : ''
    const hideout = s.hideout ? `<p class="dialogue-hideout">藏身处：${esc(s.hideout)}</p>` : ''
    const rumorLedger = s.rumorLedger ? `<p class="dialogue-rledger">传闻账：${esc(s.rumorLedger)}</p>` : ''
    const secretHold = s.secretHold ? `<p class="dialogue-shold">藏话：${esc(s.secretHold)}</p>` : ''
    const errand = s.errand ? `<p class="dialogue-errand">跑腿：${esc(s.errand)}</p>` : ''
    const companion = s.companion ? `<p class="dialogue-companion">旅伴：${esc(s.companion)}</p>` : ''
    const atStation = s.atStation ? `<p class="dialogue-atstation">所在：${esc(s.atStation)}</p>` : ''
    const readout = s.readout ? `<p class="dialogue-readout">江湖：${esc(s.readout)}</p>` : ''
    const layer = s.layer ? `<p class="dialogue-layer">${esc(s.layer)}</p>` : ''
    const chain = s.chain ? `<p class="dialogue-chain">可追问：${esc(s.chain)}</p>` : ''

    const details = profile + preference + affinity + trust + bio + gossip + relation + feud + gift + acquaintance + favor + badge + catchphrase + appearance + dialect + voice + legacy + regret + seasonGreeting + posture + fear + aura + nameStyle + height + patron + clothing + attitude + secret + friends + gates + bond + scar + home + hobby + pet + voiceTone + habit + portrait + pose + collection + hairStyle + mentor + family + mount + facialHair + title + motto + enemy + disciple + eye + trait + scent + silhouette + tattoo + birthmark + recommend + moodReason + dream + remark + reunion + age + secretPast + gossipDigest + rumorSummary + omen + habitualPlace + travelPlan + presenceHintEl + hideout + rumorLedger + secretHold + errand + companion + atStation + readout
    const detailBlock = details
      ? `<details class="dialogue-details" open><summary>角色档案</summary><div class="dialogue-details-body">${details}</div></details>`
      : ''

    this.body.innerHTML =
      `<div class="dialogue-head">` +
        `<span class="dialogue-name">${name}</span>` +
        `<span class="dialogue-mood">${mood}</span>` +
      `</div>` +
      detailBlock + meta + layer +
      `<p class="dialogue-line">${line}</p>` +
      whisper + memory + aside + gesture + finish + chain + hint

    this.actions.innerHTML = s.actions.map((a) => this.renderAction(a)).join('')
  }

  private renderAction(a: DialogueAction): string {
    const cls = ['dialogue-act', a.kind, a.locked ? 'locked' : ''].filter(Boolean).join(' ')
    const dis = a.locked ? ' disabled' : ''
    const reason = a.locked && a.reason ? ` <span class="reason">${esc(a.reason)}</span>` : ''
    return `<button type="button" class="${cls}" data-act="${esc(a.id)}"${dis}>${esc(a.text)}${reason}</button>`
  }
}
