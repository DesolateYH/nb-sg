/**
 * NPC 对话会话 —— 纯数据状态机，DOM/打字机在 DialogueBox 里。
 *
 * 一切只吃 (npcId, ctx)，产出玩家看得见的文案与可点动作；
 * 不进协议、不存档，两端可从同一份数据现算。
 *
 * ⚠ 分档、映射与文案拼装 demo 自创，复用 shared/dialogue* 的既有数据。
 */
import { NPCS } from '../../shared/npc'
import { DAY_LENGTH_S, TICK_RATE } from '../../shared/constants'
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

export type DialoguePhase = 'talk' | 'leaving'

export interface DialogueAction {
  id: string
  text: string
  kind: 'trade' | 'chat' | 'topic' | 'leave'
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
}

export interface DialogueCtx {
  level: number
  talks: number
  tick: number
  absenceTicks?: number
}

const NPC_IDS = new Set(NPCS.map((n) => n.id))
const PERIOD = TICK_RATE * DAY_LENGTH_S

function isNpc(id: unknown): id is string {
  return typeof id === 'string' && NPC_IDS.has(id)
}

function cleanInt(v: unknown, fallback: number, min = 0): number {
  return typeof v === 'number' && Number.isInteger(v) && Number.isFinite(v) && v >= min ? v : fallback
}

function cleanCtx(c: DialogueCtx | null | undefined): Required<DialogueCtx> {
  const raw = c && typeof c === 'object' ? c : ({} as DialogueCtx)
  return {
    level: cleanInt(raw.level, 1, 1),
    talks: cleanInt(raw.talks, 0, 0),
    tick: typeof raw.tick === 'number' && Number.isFinite(raw.tick) ? raw.tick : 0,
    absenceTicks: cleanInt(raw.absenceTicks, 0, 0),
  }
}

/**
 * 把服务器 tick 映射成 dialogueGreeting 的一天刻度。
 * 映射沿用「玩家看见的天色」：白昼/拂晓→day，黄昏→dusk，夜里→night。
 */
export function dialogueDayTickOf(tick: number): number {
  const frac = dayTimeOf(typeof tick === 'number' ? tick : NaN)
  // 0..0.385 day, 0.385..0.55 dusk, 0.55..0.75 night, 0.75..1 day(dawn)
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

function buildActions(id: string, level: number): DialogueAction[] {
  const out: DialogueAction[] = [
    { id: 'trade', text: tradeText(id), kind: 'trade', effect: tradeEffect(id) },
  ]
  out.push(...topicActions(id, level))
  const chat = chatAction(id)
  if (chat) out.push(chat)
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
  } else {
    line = greetingForTalks(id, dayTick, c.talks) || greetingOf(id, dayTick)
  }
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
    actions: buildActions(id, c.level),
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
    return s
  }

  if (action.kind === 'chat') {
    const pick = pickFreshSmallTalk(s.npcId, s.asked, c.tick)
    s.line = pick.line
    s.aside = pick.aside
    const chatMark = `chat:${pick.line}`
    if (!s.asked.includes(chatMark)) s.asked.push(chatMark)
    return s
  }

  return state
}

export function leaveTalk(state: DialogueState | null | undefined): DialogueState | null {
  if (!state || typeof state !== 'object' || !isNpc(state.npcId)) return null
  const s = cloneState(state)
  const tier = farewellTierOf(s.talks - 1) // talks was incremented on open
  s.phase = 'leaving'
  s.line = farewellByTalks(s.npcId, s.talks - 1)
  const gTable = GESTURES[s.npcId]
  const fTable = FINISHES[s.npcId]
  s.gesture = gTable?.[tier] ?? gTable?.warm ?? gTable?.cold ?? ''
  s.finish = fTable?.[tier]?.text ?? fTable?.warm?.text ?? fTable?.cold?.text ?? ''
  s.actions = [{ id: 'close', text: '结束对话', kind: 'leave', effect: 'close' }]
  return s
}
