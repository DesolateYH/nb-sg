/**
 * 版本构建时刻 —— 界面上回答「我这一页到底是不是刚部署上来的那一版」。
 *
 * `__BUILD_AT__` 由 `vite.config.ts` 的 `define` 在**构建那一刻**注入（每次
 * `vite build` 取当下时间，可用环境变量 `BUILD_AT` 覆盖）。所以它是产物自己的
 * 出生证明，**不是页面加载时刻** —— 后者恒等于「现在」，对判断部署毫无用处。
 *
 * 用法上的分工：
 *   - 入场页最下面那一行 `buildStampLine()`（main.ts 写进 #build-stamp）
 *   - 菜单设置页一行 `buildStampRow()`（Menu.renderSys）
 *
 * 测试 / 别的构建方式下没有这个 define：`typeof` 守门让模块照常可导入，
 * 两个入口都退回可读的「构建时间未知」，绝不抛 ReferenceError。
 */
declare const __BUILD_AT__: string | undefined

/** 原始注入值；没注入时是 undefined。 */
export const BUILD_AT_RAW: string | undefined =
  typeof __BUILD_AT__ === 'string' && __BUILD_AT__.length > 0 ? __BUILD_AT__ : undefined

/** 读不到时刻时的固定文案。**不回显输入** —— 见 tests/buildInfo.test.ts。 */
export const BUILD_AT_UNKNOWN = '构建时间未知'

/**
 * 只认 `toISOString()` 产出的形状：`YYYY-MM-DDTHH:MM[:ss[.sss]](Z|±HH:MM)`。
 *
 * 两道理由，都不是洁癖：
 *  1. V8 的日期解析宽容得离谱（`'<svg onload=1>'` 都能被当成日期读出 2001 年），
 *     只靠 `new Date()` 判非法，坏输入会变成一个**看着像真的**的日期 —— 而这行
 *     界面存在的全部意义就是比对日期，给出错日期比说「未知」更糟。
 *  2. 纯日期（`2026-12-02`）不带时区时按规范当 UTC 午夜，换到别的时区日期都会
 *     挪一天，同样是「看得出但不对」。所以时分必填，缺了就当没注入。
 */
const ISO_STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?(Z|[+-]\d{2}:?\d{2})?$/

/**
 * 把 ISO 时刻排成 `2026-12-02 22:33`。
 *
 * 按**浏览者所在时区**排：构建时刻由部署机的钟给出，看到它的人多半在别的时区，
 * 换算过来才有的比（「是不是我今天部署的那次」）。
 *
 * 参数收成 `unknown`：这是要往界面上画的字符串，脏输入（非字符串 / 无效日期）
 * 一律给 UNKNOWN，不原样回显。产出只可能是数字、`-` `:` 空格，或上面那句固定中文，
 * 所以塞进 innerHTML 也不会夹带标签 —— 这条性质有测试钉住。
 *
 * 只显示到分钟：一次部署（传源码 → docker build → 起容器）远超一分钟，
 * 分钟粒度足够分辨两次部署，秒数只是噪音。
 */
export function formatBuildAt(raw: unknown = BUILD_AT_RAW): string {
  if (typeof raw !== 'string' || !ISO_STAMP.test(raw)) return BUILD_AT_UNKNOWN
  const t = new Date(raw).getTime()
  if (!Number.isFinite(t)) return BUILD_AT_UNKNOWN
  const d = new Date(t)
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
    + ` ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** 入场页最底下那一整行。 */
export function buildStampLine(raw: unknown = BUILD_AT_RAW): string {
  const stamp = formatBuildAt(raw)
  return stamp === BUILD_AT_UNKNOWN ? `开发/测试版 · ${BUILD_AT_UNKNOWN}` : `版本构建于 ${stamp}`
}

/**
 * 设置页一行：版本 → 构建时刻 → 怎么读这个数。
 * 说明文案跟着有没有时刻走，免得「构建时间未知」旁边还写着「不是今天就去刷新」。
 */
export function buildStampRow(raw: unknown = BUILD_AT_RAW): string {
  const stamp = formatBuildAt(raw)
  const hint = stamp === BUILD_AT_UNKNOWN
    ? '这份产物没有构建时刻，是本地开发/测试版'
    : '构建时刻（按你所在时区）。停在旧日期 = 你还在看上一版'
  return `<div class="row"><span class="k">版本</span>`
    + `<span class="v stamp">${stamp}</span><span class="d">${hint}</span></div>`
}
