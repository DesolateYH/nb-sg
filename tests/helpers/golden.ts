/**
 * golden trace 回放基建：把一串输入连同每次输出记下来，
 * 重构后逐步骤重放，差异能定位到具体第几步与输入。
 */
export interface TraceStep<I, O> { input: I; output: O }

export interface ReplayResult<I> {
  ok: boolean
  failingStep?: number
  input?: I
  error?: unknown
}

export function recordTrace<I, O>(inputs: readonly I[], run: (i: I) => O): Array<TraceStep<I, O>> {
  return inputs.map((input) => ({ input, output: run(input) }))
}

export function replayTrace<I, O>(
  trace: readonly TraceStep<I, O>[],
  run: (i: I) => O,
  eq: (a: O, b: O) => boolean = (a, b) => JSON.stringify(a) === JSON.stringify(b),
): ReplayResult<I> {
  for (let i = 0; i < trace.length; i++) {
    const step = trace[i]!
    let actual: O
    try { actual = run(step.input) } catch (e) {
      return { ok: false, failingStep: i, input: step.input, error: e }
    }
    if (!eq(actual, step.output)) return { ok: false, failingStep: i, input: step.input }
  }
  return { ok: true }
}

/** 稳定摘要（FNV-1a 32 位）；golden 文件里存它即可，不存整个输出表。 */
export function traceDigest<I, O>(trace: readonly TraceStep<I, O>[]): string {
  let h = 2166136261
  for (const ch of JSON.stringify(trace)) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}
