export interface PerfArgs {
  bots: number
  seconds: number
  browser: boolean
  build: boolean
  tickHzMin: number
  frameP95Max: number
  blockMax: number
  kbMax: number
  gapP95Max: number
  profile: boolean
  swiftshader: boolean
  /** --remote 的原始值：未给值时为 true，需校验层拦下 */
  remote: string | boolean | null
}

export const PERF_DEFAULTS: Readonly<Omit<PerfArgs, 'remote'> & { remote: null }>

export interface PerfValidation {
  ok: boolean
  errors: string[]
}

export function parsePerfArgs(argv?: string[]): PerfArgs

export function validatePerfArgs(opt: PerfArgs): PerfValidation

export function parsePerfArgsChecked(argv?: string[]): PerfArgs

export interface PerfUrls {
  httpBase: string
  wsUrl: string
}

export function perfUrls(opt: PerfArgs, port: number): Readonly<PerfUrls>

export function perfBuildEnabled(opt: PerfArgs): boolean

export function perfBanner(opt: PerfArgs, urls: PerfUrls, port: number): string
