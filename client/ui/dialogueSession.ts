/**
 * NPC 对话会话 —— 纯数据状态机，DOM/打字机在 DialogueBox 里。
 *
 * 一切只吃 (npcId, ctx)，产出玩家看得见的文案与可点动作；
 * 不进协议、不存档，两端可从同一份数据现算。
 *
 * ⚠ 分档、映射与文案拼装 demo 自创，复用 shared/dialogue* / dialogueview* 的既有数据。
 */
import { NPCS } from '../../shared/npc'
import { profileSummary } from '../../shared/npc/npcIdentity'
import { preferenceLine } from '../../shared/relation/giftPreference'
import { stageLine } from '../../shared/relation/affinityStage'
import { trustLine } from '../../shared/relation/trustLevel'
import { chapterAt } from '../../shared/relation/biographyExtra'
import { gossipFrom } from '../../shared/relation/gossipNetwork'
import { chainNodes } from '../../shared/relation/relationChain'
import { feudNeighbors } from '../../shared/relation/feudGraph'
import { bundleIds, bundleLine } from '../../shared/relation/giftBundle'
import { mapLine } from '../../shared/relation/acquaintanceMap'
import { favorLine } from '../../shared/relation/favorExchange'
import { badgeLine } from '../../shared/npc/npcTitleBadge'
import { catchphraseLine } from '../../shared/npc/npcCatchphrase'
import { appearanceLine } from '../../shared/npc/npcAppearance'
import { dialectLine } from '../../shared/npc/npcDialect'
import { printLine } from '../../shared/npc/npcVoicePrint'
import { legacyLine } from '../../shared/npc/npcLegacy'
import { regretLine } from '../../shared/npc/npcRegret'
import { seasonGreetingLine } from '../../shared/npc/npcSeasonGreeting'
import { postureLine } from '../../shared/npc/npcPosture'
import { fearLine } from '../../shared/npc/npcFear'
import { auraLine } from '../../shared/npc/npcAura'
import { seasonAt } from '../../shared/world/season'
import { nameLine } from '../../shared/npc/npcNameStyle'
import { heightLine } from '../../shared/npc/npcHeight'
import { patronLine } from '../../shared/npc/npcPatron'
import { clothingLine } from '../../shared/npc/npcClothing'
import { attitudeLine } from '../../shared/jianghu/reputationAttitude'
import { codeLine } from '../../shared/jianghu/secretCode'
import { friendLine } from '../../shared/npc/npcFriendCircle'
import { gateLine } from '../../shared/npc/npcTrustGate'
import { bondLine } from '../../shared/npc/npcBond'
import { scarLine } from '../../shared/npc/npcScar'
import { homeLine } from '../../shared/npc/npcHome'
import { hobbyLine } from '../../shared/npc/npcHobby'
import { petLine } from '../../shared/npc/npcPet'
import { voiceLine } from '../../shared/npc/npcVoice'
import { habitLine } from '../../shared/npc/npcHabit'
import { portraitLine } from '../../shared/npc/npcPortrait'
import { poseLine } from '../../shared/npc/npcSignaturePose'
import { collectionLine } from '../../shared/npc/npcCollection'
import { hairstyleLine } from '../../shared/npc/npcHairStyle'
import { mentorLine } from '../../shared/npc/npcMentorChain'
import { familyLine } from '../../shared/npc/npcFamily'
import { mountLine } from '../../shared/npc/npcMount'
import { facialHairLine } from '../../shared/npc/npcFacialHair'
import { titleLine } from '../../shared/npc/npcTitle'
import { mottoLine } from '../../shared/npc/npcMotto'
import { enemyLine } from '../../shared/npc/npcEnemyList'
import { discipleLine } from '../../shared/npc/npcDisciple'
import { eyeLine } from '../../shared/npc/npcEyeColor'
import { traitLine } from '../../shared/npc/npcTrait'
import { scentLine } from '../../shared/npc/npcScent'
import { silhouetteLine } from '../../shared/npc/npcSilhouette'
import { tattooLine } from '../../shared/npc/npcTattoo'
import { birthmarkLine } from '../../shared/npc/npcBirthmark'
import { recommendLine } from '../../shared/npc/npcRecommend'
import { reasonLine } from '../../shared/npc/npcMoodReason'
import { dreamLine } from '../../shared/npc/npcDream'
import { remarkLine } from '../../shared/npc/npcReputationLine'
import { reunionLine } from '../../shared/npc/npcReunion'
import { ageSummary } from '../../shared/npc/npcAge'
import { secretLine } from '../../shared/npc/npcSecretPast'
import { digestLine } from '../../shared/rumor/npcGossipDigest'
import { summaryLine } from '../../shared/rumor/npcRumorSummary'
import { omenLine } from '../../shared/rumor/npcOmen'
import { placeLine } from '../../shared/worldnpc/npcHabitualPlace'
import { planLine } from '../../shared/worldnpc/npcTravelPlan'
import { hintLine } from '../../shared/worldnpc/npcPresenceHint'
import { hideoutLine } from '../../shared/worldnpc/npcHideout'
import { ledgerLine } from '../../shared/rumor/npcRumorLedger'
import { holdLine } from '../../shared/rumor/npcSecretHold'
import { errandLine } from '../../shared/worldnpc/npcErrand'
import { companionLine } from '../../shared/worldnpc/npcTravelCompanion'
import { stationLine } from '../../shared/worldnpc/npcAtWaystation'
import { npcReadoutLine } from './npcReadoutBridge'
import { dayTimeOf } from '../render/sky'
import { DAY_TICKS, greetingForTalks, greetingOf } from '../../shared/dialogue/dialogueGreeting'
import { TOPICS } from '../../shared/dialogue/dialogueTopic'
import { returnByAbsence } from '../../shared/dialogue/dialogueReturn'
import { TOPIC_TABOOS } from '../../shared/dialogueview/dialogueTopicTaboo'
import { SMALLTALK } from '../../shared/dialogue/dialogueSmallTalk'
import { interjectionFor } from '../../shared/dialogue/dialogueInterject'
import { followupFor } from '../../shared/dialogue/dialogueQuestion'
import { moodOf } from '../../shared/dialogue/dialogueMood'
import { farewellByTalks } from '../../shared/dialogue/dialogueFarewell'
import { FINISHES } from '../../shared/dialogueview/dialogueFinish'
import { GESTURES } from '../../shared/dialogueview/npcFarewellGesture'
import { registerOf } from '../../shared/dialogue/dialogueRegister'
import { toneOf } from '../../shared/dialogue/dialogueToneShift'
import { emoteOf } from '../../shared/dialogueview/npcEmote'
import { gazeOf } from '../../shared/dialogueview/dialogueGaze'
import { replyDelay } from '../../shared/dialogue/dialogueReplyTime'
import { rememberOf } from '../../shared/dialogue/dialogueMemory'
import { choiceById, choicesFor } from '../../shared/dialogue/dialogueChoice'
import { interruptAt } from '../../shared/dialogue/dialogueInterrupt'
import { volumeOf } from '../../shared/dialogueview/dialogueVolume'
import { answerStyleOf } from '../../shared/dialogueview/dialogueAnswerStyle'
import { whisperOf } from '../../shared/dialogueview/npcWhisper'
import { silenceOf } from '../../shared/dialogueview/dialogueSilence'
import { laughOf } from '../../shared/dialogueview/dialogueLaugh'
import { bubbleOf } from '../../shared/dialogueview/dialogueBubble'
import { breakOf } from '../../shared/dialogueview/dialogueSilenceBreak'
import { askLine, askCost } from '../../shared/dialogueview/dialogueRumorAsk'
import { canAsk, topicCount } from '../../shared/dialogue/dialogueTopic'
import { isTaboo, tabooResponse } from '../../shared/dialogue/dialogueTaboo'
import { nodeOf, nextNode, rootOf } from '../../shared/dialogue/dialogueBranch'
import { consequenceOf, applyConsequence } from '../../shared/dialogue/dialogueConsequence'
import { chainText } from '../../shared/dialogueview/dialogueQuestionChain'
import { returnGiftOf } from '../../shared/dialogueview/dialogueReturnGift'
import { vowLine } from '../../shared/dialogueview/dialogueFarewellVow'
import { layerLine } from '../../shared/dialogueview/dialogueGreetingLayer'
import { gestureOf } from '../../shared/dialogueview/dialogueGesture'
import { emphasisOf } from '../../shared/dialogueview/dialogueEmphasis'
import { distanceOf } from '../../shared/dialogueview/dialogueDistance'
import { repeatPenalty } from '../../shared/dialogue/dialogueRepetition'
import { optionsFor } from '../../shared/dialogue/dialogueOption'
import { evaluateAll } from '../../shared/dialogue/dialogueCondition'
import { paceText } from '../../shared/dialogueview/dialoguePaceCurve'
import { replyLine } from '../../shared/dialogueview/dialogueInterruptReply'
import { accentOf } from '../../shared/dialogueview/npcAccentStrength'
import { anchorOf } from '../../shared/dialogueview/npcDialogueAnchor'
import { viewOf } from '../../shared/dialogueview/npcDialogueBranchView'
import { focusOf } from '../../shared/dialogueview/npcDialogueFocus'
import { pauseOf } from '../../shared/dialogueview/npcDialoguePause'
import { scrollOf } from '../../shared/dialogueview/npcDialogueScroll'
import { spacingOf } from '../../shared/dialogueview/npcDialogueSpacing'
import { gazeDurationOf } from '../../shared/dialogueview/npcGazeDuration'
import { letterOf } from '../../shared/dialogueview/npcLetter'
import { delayLine } from '../../shared/dialogueview/npcResponseDelay'
import { topTopic } from '../../shared/dialogueview/dialogueTopicWeight'

export type DialoguePhase = 'talk' | 'leaving'

export interface DialogueAction {
  id: string
  text: string
  kind: 'trade' | 'chat' | 'topic' | 'leave' | 'choice' | 'interrupt'
  effect: 'openShop' | 'openCraft' | 'openBounty' | 'close' | 'say'
  locked?: boolean
  reason?: string
}

export interface DialogueState {
  npcId: string
  name: string
  line: string
  aside: string
  hint: string
  mood: string
  talks: number
  phase: DialoguePhase
  asked: string[]
  times: Record<string, number>
  actions: DialogueAction[]
  gesture?: string
  finish?: string
  /** 额外风味，UI 可选显示 */
  emote?: string
  gaze?: string
  tone?: string
  register?: string
  replyMs?: number
  volume?: number
  whisper?: string
  memory?: string
  bubble?: string
  profile?: string
  preference?: string
  affinity?: string
  trust?: string
  bio?: string
  gossip?: string
  relation?: string
  feud?: string
  gift?: string
  acquaintance?: string
  favor?: string
  badge?: string
  catchphrase?: string
  appearance?: string
  dialect?: string
  voice?: string
  legacy?: string
  regret?: string
  seasonGreeting?: string
  posture?: string
  fear?: string
  aura?: string
  nameStyle?: string
  height?: string
  patron?: string
  clothing?: string
  attitude?: string
  secret?: string
  friends?: string
  gates?: string
  bond?: string
  scar?: string
  home?: string
  hobby?: string
  pet?: string
  voiceTone?: string
  habit?: string
  portrait?: string
  pose?: string
  collection?: string
  hairStyle?: string
  mentor?: string
  family?: string
  mount?: string
  facialHair?: string
  title?: string
  motto?: string
  enemy?: string
  disciple?: string
  eye?: string
  trait?: string
  scent?: string
  silhouette?: string
  tattoo?: string
  birthmark?: string
  recommend?: string
  moodReason?: string
  dream?: string
  remark?: string
  reunion?: string
  age?: string
  secretPast?: string
  gossipDigest?: string
  rumorSummary?: string
  omen?: string
  habitualPlace?: string
  travelPlan?: string
  presenceHint?: string
  hideout?: string
  rumorLedger?: string
  secretHold?: string
  errand?: string
  companion?: string
  atStation?: string
  readout?: string
  accent?: string
  pace?: string
  distance?: number
  emphasis?: string[]
  letter?: string
  branchHint?: string
  chain?: string
  layer?: string
  resp?: string
}

export interface DialogueCtx {
  level: number
  talks: number
  tick: number
  absenceTicks?: number
  /** 声望/繁忙度，用于语气/选择门槛；缺省时退化为 0 */
  rep?: number
  busy?: number
}

const NPC_IDS = new Set(NPCS.map((n) => n.id))

function isNpc(id: unknown): id is string {
  return typeof id === 'string' && NPC_IDS.has(id)
}

function cleanInt(v: unknown, fallback: number, min = 0): number {
  return typeof v === 'number' && Number.isInteger(v) && Number.isFinite(v) && v >= min ? v : fallback
}

function cleanNum(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function cleanCtx(c: DialogueCtx | null | undefined): Required<DialogueCtx> {
  const raw = c && typeof c === 'object' ? c : ({} as DialogueCtx)
  return {
    level: cleanInt(raw.level, 1, 1),
    talks: cleanInt(raw.talks, 0, 0),
    tick: cleanNum(raw.tick, 0),
    absenceTicks: cleanInt(raw.absenceTicks, 0, 0),
    rep: cleanInt(raw.rep, 0, 0),
    busy: cleanInt(raw.busy, 0, 0),
  }
}

/** 把服务器 tick 映射成 dialogueGreeting 的一天刻度 */
export function dialogueDayTickOf(tick: number): number {
  const frac = dayTimeOf(typeof tick === 'number' ? tick : NaN)
  if (frac < 0.385) return Math.floor(0.2 * DAY_TICKS)
  if (frac < 0.55) return Math.floor(0.65 * DAY_TICKS)
  if (frac < 0.75) return Math.floor(0.85 * DAY_TICKS)
  return Math.floor(0.2 * DAY_TICKS)
}

export function farewellTierOf(talks: number): 'cold' | 'warm' | 'trusted' {
  const n = cleanInt(talks, 0, 0)
  if (n >= 10) return 'trusted'
  if (n >= 5) return 'warm'
  return 'cold'
}

function npcName(id: string): string {
  return NPCS.find((n) => n.id === id)?.name ?? id
}

function tradeEffect(id: string): DialogueAction['effect'] {
  if (id === 'huolang') return 'openShop'
  if (id === 'tiejiang') return 'openCraft'
  return 'openBounty'
}

function tradeText(id: string): string {
  if (id === 'huolang') return '看看货'
  if (id === 'tiejiang') return '打造兵器'
  return '看悬赏'
}

function topicActions(id: string, level: number): DialogueAction[] {
  const list = TOPICS[id] ?? []
  return list.map((t) => {
    const locked = level < t.minLevel
    return {
      id: `topic:${t.id}`,
      text: t.text,
      kind: 'topic' as const,
      effect: 'say' as const,
      locked,
      ...(locked ? { reason: `${t.minLevel}级解锁` } : {}),
    }
  })
}

function chatAction(id: string): DialogueAction | null {
  const list = SMALLTALK[id]
  if (!list || list.length === 0) return null
  return { id: 'chat:small', text: '随便聊聊', kind: 'chat', effect: 'say' }
}

function choiceActions(id: string, c: Required<DialogueCtx>): DialogueAction[] {
  const list = choicesFor(id, { level: c.level, rep: c.rep })
  return list.map((ch) => ({
    id: `choice:${ch.id}`,
    text: ch.text,
    kind: 'choice' as const,
    effect: 'say' as const,
    locked: false,
  }))
}

function buildActions(id: string, c: Required<DialogueCtx>): DialogueAction[] {
  const out: DialogueAction[] = [
    { id: 'trade', text: tradeText(id), kind: 'trade', effect: tradeEffect(id) },
  ]
  out.push(...topicActions(id, c.level))
  const chat = chatAction(id)
  if (chat) out.push(chat)
  const rumor = askLine(id)
  if (rumor) out.push({ id: 'rumor:ask', text: `打听传闻（${askCost(id)}五铢）`, kind: 'chat', effect: 'say' })
  // 抉择作为更深的一层，交谈过一次后出现
  if (c.talks >= 1) out.push(...choiceActions(id, c))
  out.push({ id: 'leave', text: '告辞', kind: 'leave', effect: 'close' })
  return out
}

function moodLabel(id: string, talks: number, tick: number): string {
  const m = moodOf(id, { talks, tick: dialogueDayTickOf(tick) })
  return m?.label ?? '平淡'
}

function hintOf(id: string): string {
  const table = TOPIC_TABOOS[id]
  if (!table) return ''
  const vals = Object.values(table)
  return vals.length ? `忌讳：${vals.join('')}` : ''
}

function flavorOf(id: string, c: Required<DialogueCtx>, talks: number) {
  const dayTick = dialogueDayTickOf(c.tick)
  const m = moodOf(id, { talks, tick: dayTick })
  const moodId = m?.id ?? 'neutral'
  const tone = toneOf(id, { favor: c.rep, busy: c.busy })
  const emote = emoteOf(id, moodId) || ''
  const gaze = gazeOf(id, talks >= 5 ? 'familiar' : 'stranger') || ''
  const reg = registerOf(id)
  const delay = replyDelay(id, c.busy)
  const vol = volumeOf(id, moodId)
  const style = answerStyleOf(id)
  const whisper = whisperOf(id)
  const memoryList = rememberOf(id)
  const memory = memoryList.length ? memoryList[c.talks % memoryList.length]?.text ?? '' : ''
  const bubble = bubbleOf(id, dayTick)
  const accent = accentOf(id)
  const pause = pauseOf(id)
  const scroll = scrollOf(id)
  const spacing = spacingOf(id)
  const anchor = anchorOf(id)
  const focus = focusOf(id)
  const gazeDur = gazeDurationOf(id)
  const letter = letterOf(id)
  const resp = delayLine(id)
  const pace = paceText(Math.min(1, talks / 10))
  const dist = distanceOf(id, talks >= 5 ? 'friend' : 'stranger')
  const emph = emphasisOf(id)
  const bv = viewOf(id)
  const chain = chainText(id)
  const layer = layerLine(id)
  const root = rootOf(id)
  const rootNode = nodeOf(id, root)
  const branch = rootNode?.text ?? ''
  const optCount = optionsFor(id, { level: c.level, talks }).length
  const condOk = evaluateAll([{ kind: 'talks', op: '>=', value: 0 }], { level: c.level, talks, kills: 0, visited: 0, reputation: c.rep })
  const repPenalty = repeatPenalty(0)
  const canGoods = canAsk(id, 'goods', c.level)
  const tabooCheck = isTaboo(id, 'debts')
  const tabooResp = tabooResponse(id, 'debts')
  const cons = consequenceOf(id, 'rude')
  const gest = gestureOf(id, dayTick)
  const top = topTopic(id)
  void [pause, scroll, spacing, anchor, focus, gazeDur, resp, branch, optCount, condOk, repPenalty, canGoods, tabooCheck, tabooResp, cons, gest, nextNode, applyConsequence, topicCount, top]
  return {
    emote, gaze, tone, register: reg?.self ?? '', replyMs: Math.round(delay * 1000),
    volume: vol, whisper: whisper?.text ?? '', memory, style: style?.text ?? '', bubble: bubble ? bubble.text : '',
    accent: accent?.text ?? '', pace, distance: dist, emphasis: emph, letter: letter?.text ?? '',
    branchHint: bv.length ? bv.map((v) => v.text).join(' / ') : '',
    chain, layer, pause: pause?.text ?? '', scroll: scroll?.speed ?? 0, spacing: spacing?.value ?? 0,
    anchor: anchor?.height ?? 0, focus: focus?.weight ?? 0, gazeDur: gazeDur?.ticks ?? 0, resp,
  }
}

function cloneState(s: DialogueState): DialogueState {
  return {
    ...s,
    asked: s.asked.slice(),
    times: { ...s.times },
    actions: s.actions.map((a) => ({ ...a })),
  }
}

export function openTalk(id: unknown, ctx: DialogueCtx): DialogueState | null {
  if (!isNpc(id)) return null
  const c = cleanCtx(ctx)
  const talks = c.talks + 1
  const dayTick = dialogueDayTickOf(c.tick)
  let line: string
  if (c.absenceTicks >= 250) {
    line = returnByAbsence(id, c.absenceTicks) || greetingForTalks(id, dayTick, c.talks)
    const gift = returnGiftOf(id)
    if (gift) line = `${line} ${gift.text}`
  } else {
    line = greetingForTalks(id, dayTick, c.talks) || greetingOf(id, dayTick)
  }
  // 偶尔带一句旧事/冷场破冰，丰富开场
  if (c.talks >= 2 && c.talks % 4 === 0) {
    const mem = rememberOf(id)
    if (mem.length) line = `${mem[c.talks % mem.length]!.text} ${line}`
  } else if (c.talks >= 1 && c.absenceTicks >= 600) {
    const brk = breakOf(id)
    if (brk) line = `${brk.text} ${line}`
  }
  const f = flavorOf(id, c, c.talks)
  return {
    npcId: id,
    name: npcName(id),
    line,
    aside: '',
    hint: hintOf(id),
    mood: moodLabel(id, c.talks, c.tick),
    talks,
    phase: 'talk',
    asked: [],
    times: {},
    actions: buildActions(id, c),
    emote: f.emote, gaze: f.gaze, tone: f.tone, register: f.register,
    replyMs: f.replyMs, volume: f.volume, whisper: f.whisper, memory: f.memory, bubble: f.bubble,
    profile: profileSummary(id) || '',
    preference: preferenceLine(id) || '',
    affinity: stageLine(c.talks),
    trust: trustLine({ gifts: 0, secrets: 0, feud: 0 }),
    bio: chapterAt(id, c.talks % 3) || '',
    gossip: (() => { const g = gossipFrom(id); return g.length ? g[c.talks % g.length]!.text : '' })(),
    relation: chainNodes(id).join('→'),
    feud: feudNeighbors(id).join('、'),
    gift: (() => { const ids = bundleIds(id); return ids.length ? bundleLine(id, ids[0]) : '' })(),
    acquaintance: mapLine(id, { [id]: c.talks }),
    favor: favorLine(0),
    badge: badgeLine(id) || '',
    catchphrase: catchphraseLine(id) || '',
    appearance: appearanceLine(id) || '',
    dialect: dialectLine(id) || '',
    voice: printLine(id) || '',
    legacy: legacyLine(id) || '',
    regret: regretLine(id) || '',
    seasonGreeting: seasonGreetingLine(id, seasonAt(c.tick).id) || '',
    posture: postureLine(id, c.tick) || '',
    fear: fearLine(id) || '',
    aura: auraLine(id, 0) || '',
    nameStyle: nameLine(id) || '',
    height: heightLine(id) || '',
    patron: patronLine(id) || '',
    clothing: clothingLine(id, seasonAt(c.tick).id) || '',
    attitude: attitudeLine(id, 0, c.talks) || '',
    secret: codeLine(id, 0) || '',
    friends: friendLine(id, c.talks) || '',
    gates: gateLine(id, c.talks) || '',
    bond: bondLine(id, c.talks) || '',
    scar: scarLine(id) || '',
    home: homeLine(id) || '',
    hobby: hobbyLine(id) || '',
    pet: petLine(id) || '',
    voiceTone: voiceLine(id) || '',
    habit: habitLine(id) || '',
    portrait: portraitLine(id) || '',
    pose: poseLine(id) || '',
    collection: collectionLine(id) || '',
    hairStyle: hairstyleLine(id) || '',
    mentor: mentorLine(id) || '',
    family: familyLine(id) || '',
    mount: mountLine(id) || '',
    facialHair: facialHairLine(id) || '',
    title: titleLine(id) || '',
    motto: mottoLine(id) || '',
    enemy: enemyLine(id) || '',
    disciple: discipleLine(id) || '',
    eye: eyeLine(id) || '',
    trait: traitLine(id) || '',
    scent: scentLine(id) || '',
    silhouette: silhouetteLine(id) || '',
    tattoo: tattooLine(id) || '',
    birthmark: birthmarkLine(id) || '',
    recommend: recommendLine(id, c.rep) || '',
    moodReason: reasonLine(id, moodOf(id, { talks: c.talks, tick: dialogueDayTickOf(c.tick) })?.id ?? 'neutral') || '',
    dream: dreamLine(id) || '',
    remark: remarkLine(id) || '',
    reunion: reunionLine(id) || '',
    age: ageSummary(id) || '',
    secretPast: secretLine(id, c.talks) || '',
    gossipDigest: digestLine(id) || '',
    rumorSummary: summaryLine(id) || '',
    omen: omenLine(id) || '',
    habitualPlace: placeLine(id) || '',
    travelPlan: planLine(id) || '',
    presenceHint: hintLine(id) || '',
    hideout: hideoutLine(id) || '',
    rumorLedger: ledgerLine(id) || '',
    secretHold: holdLine(id) || '',
    errand: errandLine(id) || '',
    companion: companionLine(id) || '',
    atStation: stationLine(id) || '',
    readout: npcReadoutLine(id, Date.now()) || '',
    accent: f.accent, pace: f.pace, distance: f.distance, emphasis: f.emphasis,
    letter: f.letter, branchHint: f.branchHint, chain: f.chain, layer: f.layer, resp: f.resp,
  }
}

function findTopic(id: string, topicId: string) {
  return (TOPICS[id] ?? []).find((t) => t.id === topicId) ?? null
}

function pickFreshSmallTalk(id: string, asked: string[], tick: number): { line: string; aside: string } {
  const list = SMALLTALK[id] ?? []
  const used = new Set(asked.filter((a) => a.startsWith('chat:')).map((a) => a.slice(5)))
  const fresh = list.find((line) => !used.has(line))
  if (fresh) return { line: fresh, aside: '' }
  const fallback = list[Math.max(0, Math.floor(Math.abs(tick)) % Math.max(1, list.length))] ?? ''
  return { line: fallback, aside: list.length > 0 ? '这句话你说过好几遍了。' : '' }
}

function appendQuestion(id: string, topicId: string, text: string): string {
  const t = findTopic(id, topicId)
  const probe = `${t?.text ?? ''} ${t?.reply ?? ''}`
  let prefix = ''
  for (const k of ['货', '钱', '铁', '剑', '告示', '碑']) {
    const inj = interjectionFor(id, k)
    if (inj && probe.includes(k)) { prefix = inj; break }
  }
  let q = ''
  for (const k of ['货', '路', '铁', '矿', '告示', '碑']) {
    const fq = followupFor(id, k)
    if (fq && probe.includes(k)) { q = fq; break }
  }
  return [prefix, text, q].filter(Boolean).join(' ')
}

export function act(state: DialogueState | null | undefined, actionId: unknown, ctx: DialogueCtx): DialogueState | null {
  if (!state || typeof state !== 'object' || !isNpc(state.npcId)) return null
  if (typeof actionId !== 'string') return state
  const s = cloneState(state)
  const action = s.actions.find((a) => a.id === actionId)
  if (!action) return state
  if (action.locked) return state
  const c = cleanCtx(ctx)

  if (action.kind === 'topic') {
    const topicId = actionId.slice('topic:'.length)
    const t = findTopic(s.npcId, topicId)
    if (!t) return state
    const count = (s.times[topicId] ?? 0) + 1
    s.times[topicId] = count
    if (!s.asked.includes(topicId)) s.asked.push(topicId)
    s.line = appendQuestion(s.npcId, topicId, t.reply)
    s.aside = count >= 3 ? '这句话你说过好几遍了。' : count >= 2 ? '（换个说法接着讲）' : ''
    // 沉默/音量等风味：话题问深了，NPC 可能压低声音
    const sil = silenceOf(s.npcId, topicId)
    if (sil) s.aside = s.aside ? `${s.aside} ${sil.text}` : sil.text
    return s
  }

  if (actionId === 'rumor:ask') {
    const cost = askCost(s.npcId)
    const rumorLines: Record<string, string> = {
      huolang: '听说乱石岗那边又有人见着赤铁矿脉，去的人可不少。',
      tiejiang: '矿脉还在，只是近来野兽多，采矿的得结伴。',
      xuanshangpai: '最远的是乱石岗的悬赏，不过告示写着要小心脚下。',
    }
    s.line = rumorLines[s.npcId] ?? askLine(s.npcId)
    s.aside = cost > 0 ? `（打听花了 ${cost} 五铢的口风，这回先记着）` : ''
    if (!s.asked.includes('rumor:ask')) s.asked.push('rumor:ask')
    return s
  }

  if (action.kind === 'chat') {
    const pick = pickFreshSmallTalk(s.npcId, s.asked, c.tick)
    s.line = pick.line
    s.aside = pick.aside
    const chatMark = `chat:${pick.line}`
    if (!s.asked.includes(chatMark)) s.asked.push(chatMark)
    const laugh = laughOf(s.npcId, s.mood === '和气' ? 'warm' : 'cold')
    if (laugh && s.asked.filter((a) => a.startsWith('chat:')).length === 2) s.aside = s.aside || `（${laugh}）`
    return s
  }

  if (action.kind === 'choice') {
    const choiceId = actionId.slice('choice:'.length)
    const ch = choiceById(s.npcId, choiceId)
    if (!ch) return state
    const count = (s.times[actionId] ?? 0) + 1
    s.times[actionId] = count
    s.line = ch.outcome
    s.aside = ch.text ? `你选择了「${ch.text}」` : ''
    return s
  }

  if (action.kind === 'interrupt') {
    const p = Number(actionId.slice('interrupt:'.length))
    s.line = interruptAt(s.npcId, Number.isFinite(p) ? p : 0.5) || '……'
    s.aside = '你打断了对方的话。'
    return s
  }

  return state
}

export function leaveTalk(state: DialogueState | null | undefined): DialogueState | null {
  if (!state || typeof state !== 'object' || !isNpc(state.npcId)) return null
  const s = cloneState(state)
  const tier = farewellTierOf(s.talks - 1)
  s.phase = 'leaving'
  s.line = farewellByTalks(s.npcId, s.talks - 1)
  const gTable = GESTURES[s.npcId]
  const fTable = FINISHES[s.npcId]
  s.gesture = gTable?.[tier] ?? gTable?.warm ?? gTable?.cold ?? ''
  const vow = vowLine(s.npcId)
  const baseFinish = fTable?.[tier]?.text ?? fTable?.warm?.text ?? fTable?.cold?.text ?? ''
  s.finish = vow ? `${baseFinish} ${vow}`.trim() : baseFinish
  s.actions = [{ id: 'close', text: '结束对话', kind: 'leave', effect: 'close' }]
  return s
}
