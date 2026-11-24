/**
 * 时钟守门不变量审计 —— 把 G01 全套约束做成一份可复跑的报告。
 *
 * 为什么值得单独一层：期限平移是「静默修复」，正确性很难从一次运行看出来。
 * 这份报告每次都真跑 ClockDiscipline / ConnectionWatch / ClockJumpJournal 的
 * 场景，任一行红就说明守门在当前阈值下已经失效。阈值可注入，审计器自己也能
 * 被证伪（喂 1ms / 19.5s / 25s / 60s 阈值必须报红），不是一句 `return
 * {ok:true}` 的装饰。纯派生：不改任何被检查对象的状态，不进协议、不进存档。
 */
import {
  CONNECTION_SWEEP_MS, JOIN_DEADLINE_MS, PING_INTERVAL_MS,
  PONG_TIMEOUT_MS, SLOW_CONNECTION_GRACE_MS,
} from '../../shared/constants'
import { ClockDiscipline, DEFAULT_FORWARD_THRESHOLD_MS } from './clockDiscipline'
import { ClockJumpJournal } from './clockJumpStats'
import { ConnectionWatch } from './connectionWatch'

/**
 * 阈值下限：一次 1 秒扫描里两个钟的采样抖动是几毫秒量级。阈值小到这个量级
 * 会把抖动当成校准，每次扫描都平移几毫秒期限 —— 期限持续漂移、台账灌满幻影。
 */
export const MIN_FORWARD_THRESHOLD_MS = 500

/**
 * 漏判时 lastPongAt 的最坏年龄：一个心跳间隔（pong 刚好在下次 ping 前收到过）
 * + 一个扫描粒度 + 一次 RTT 余量。审计用它模拟「真实跳变没被识别」的后果，
 * 而不是只靠一条上界公式 —— 公式留不出 RTT 余量时会给出假的全绿。
 */
export const MAX_PONG_AGE_MS = PING_INTERVAL_MS + CONNECTION_SWEEP_MS + 1_000

export interface ClockAuditRow {
  name: string
  ok: boolean
  detail: string
}

export interface ClockAuditReport {
  ok: boolean
  rows: ClockAuditRow[]
  failures: string[]
}

/** 跑一遍全部不变量。省略阈值用生产默认 */
export function clockAudit(thresholdMs = DEFAULT_FORWARD_THRESHOLD_MS): ClockAuditReport {
  const rows: ClockAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }

  add('threshold-sane',
    Number.isFinite(thresholdMs)
      && thresholdMs >= MIN_FORWARD_THRESHOLD_MS && thresholdMs < PONG_TIMEOUT_MS,
    `threshold=${thresholdMs}, min=${MIN_FORWARD_THRESHOLD_MS}, pong=${PONG_TIMEOUT_MS}`)

  /** 独立场景：每次新建时钟对象，互不污染基线 */
  const scenario = (dWall: number, dMono: number, withMono = true) => {
    let wall = 1_000_000
    let mono = 100
    const d = new ClockDiscipline({
      now: () => wall,
      monotonicNow: withMono ? () => mono : undefined,
      forwardThresholdMs: thresholdMs,
    })
    d.sample()
    wall += dWall
    mono += dMono
    return d.sample()
  }

  const jitter = scenario(1_003, 1_000)
  add('jitter-not-jump', jitter.kind === 'none',
    `kind=${jitter.kind}, shift=${jitter.shift}`)

  const stall = scenario(120_000, 120_000)
  add('stall-not-jump', stall.kind === 'none', `kind=${stall.kind}`)

  const forward = scenario(45_000, 0)
  add('forward-detected',
    forward.kind === 'forward' && forward.shift === 45_000,
    `kind=${forward.kind}, shift=${forward.shift}`)

  const small = scenario(25_000, 0)
  add('small-jump-detected',
    small.kind === 'forward' && small.shift === 25_000,
    `kind=${small.kind}, shift=${small.shift}`)

  const backward = scenario(-300_000, 1_000)
  add('backward-detected',
    backward.kind === 'backward' && backward.shift === -300_000,
    `kind=${backward.kind}, shift=${backward.shift}`)

  const legacy = scenario(86_400_000, 0, false)
  add('legacy-unarmed', legacy.kind === 'none', `kind=${legacy.kind}`)

  /**
   * 行为级场景：先正常走 MAX_PONG_AGE_MS 让 lastPongAt 变老，再插入一次跳变。
   * journal 若给出就顺带验证 onClockJump 旁路记账确实收到了这次事件。
   */
  const watchScenario = (jumpMs: number, journal?: ClockJumpJournal) => {
    let wall = 1_000_000
    let mono = 100
    let terminated = false
    const watch = new ConnectionWatch({
      now: () => wall,
      monotonicNow: () => mono,
      forwardJumpThresholdMs: thresholdMs,
      onClockJump: journal
        ? (e) => journal.note({
          wall: e.wall, kind: e.kind, shift: e.shift,
          wallDelta: e.shift, monoDelta: 0,
        })
        : undefined,
      pingIntervalMs: PING_INTERVAL_MS,
      pongTimeoutMs: PONG_TIMEOUT_MS,
      joinDeadlineMs: JOIN_DEADLINE_MS,
      sendBufferMax: 64 * 1024,
      slowGraceMs: SLOW_CONNECTION_GRACE_MS,
      closeGraceMs: 1_000,
    })
    const ws = {
      readyState: 1, bufferedAmount: 0,
      ping() {}, close() {},
      terminate() { terminated = true },
    }
    watch.add(ws, { onExpire: () => {} })
    watch.markJoined(ws)
    wall += MAX_PONG_AGE_MS
    mono += MAX_PONG_AGE_MS
    watch.sweep()
    wall += jumpMs
    watch.sweep()
    return {
      ok: !terminated && watch.size === 1,
      detail: `jump=${jumpMs}, age=${MAX_PONG_AGE_MS}, terminated=${terminated}, size=${watch.size}`,
    }
  }

  const bigJump = watchScenario(45_000)
  add('watch-survives-jump', bigJump.ok, bigJump.detail)

  const smallJump = watchScenario(25_000)
  add('watch-survives-small-jump', smallJump.ok, smallJump.detail)

  // 最关键的一行：恰好等于阈值的跳变不会被识别（判据是严格大于），必须仍然
  // 杀不掉健康连接。测 threshold-1 会漏掉「正好等于阈值」的边界，给高阈值
  // 留下假的全绿。
  const effective = Number.isFinite(thresholdMs) ? thresholdMs : DEFAULT_FORWARD_THRESHOLD_MS
  const undetected = watchScenario(Math.max(0, effective))
  add('watch-survives-undetected-jump', undetected.ok, undetected.detail)

  const hookJournal = new ClockJumpJournal()
  const hook = watchScenario(45_000, hookJournal)
  add('journal-hook',
    hook.ok && hookJournal.forwardCount === 1 && hookJournal.totalShiftMs === 45_000,
    `${hook.detail}, journal=${hookJournal.summaryText()}`)

  // 台账用独立样本，不复用上面场景的产物 —— 否则场景与台账一起错时也全绿
  const journal = new ClockJumpJournal()
  journal.note({ wall: 1, kind: 'forward', shift: 12_000, wallDelta: 13_000, monoDelta: 1_000 })
  journal.note({ wall: 2, kind: 'backward', shift: -3_000, wallDelta: -3_000, monoDelta: 0 })
  const journalOk = journal.rows().length === 2
    && journal.totalShiftMs === 9_000
    && journal.forwardCount === 1 && journal.backwardCount === 1
    && journal.summaryText().includes('前跳 1 次')
  add('journal-total', journalOk, journal.summaryText())

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
