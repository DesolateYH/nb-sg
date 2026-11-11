/**
 * 安全区。
 *
 * `index.html` 的 viewport meta 带着 `viewport-fit=cover`——画布因此铺满整块
 * 屏幕，**包括刘海与底部 home 条底下那两条**。那是有意的（地面与谷壁应该
 * 填满屏幕），代价是**所有 UI 都必须自己避让**，否则「攻」按钮会压在 home 条
 * 上、HUD 面板会钻进刘海里。
 *
 * 在这之前只有 DOM 任务栏做了避让（CSS 里直接写 `env(safe-area-inset-*)`），
 * 而画在 canvas 里的那一套（HUD 面板、技能栏、小地图、触屏摇杆与按钮）
 * 一点都没避——canvas 里读不到 CSS 的 env()，得靠一次探针读出来再传进排版。
 *
 * 另一半问题在 `#game` 的高度：原来是 `100vh`，而手机上那是**地址栏收起后**
 * 的高度（large viewport）。地址栏还露着的时候，画布底部那一条就在浏览器 UI
 * 底下。`100dvh` 才是「此刻真正看得见的高度」，改在 index.html 里。
 */

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 }

/**
 * `?insets=上,右,下,左` 调试覆盖。给截图脚本与调试用——无头浏览器没有刘海，
 * 不给一条人造的安全区就没法验「避让到底有没有生效」。
 *
 * 残缺或非数字一律当没给：调试参数写错了不该让整套 UI 排到屏幕外。
 */
export function parseInsetsParam(search: string): Insets | null {
  const m = /[?&]insets=([^&]*)/.exec(search)
  if (!m) return null
  // 空段（如 `,,,的某一段）当没给：Number('') === 0 会把缺段伪装成真实的 0
  const raw = m[1].split(',')
  if (raw.length !== 4 || raw.some((v) => v.trim() === '')) return null
  const parts = raw.map((v) => Number(v))
  if (parts.some((v) => !Number.isFinite(v))) return null
  const [top, right, bottom, left] = parts
  return { top, right, bottom, left }
}

/**
 * 夹一下。两件事：
 *   - 负数与 NaN 当 0。`env()` 在个别浏览器里会给出奇怪的值，
 *     而一个负的 inset 会把 UI 推到屏幕外面去。
 *   - 大到吃掉半屏的砍回来。安全区再大也不该让可用区归零——
 *     归零之后 `touchLayout` 会算出一堆重叠在一个点上的按钮。
 */
export function clampInsets(i: Insets, w: number, h: number): Insets {
  const one = (v: number, cap: number): number => (
    Number.isFinite(v) ? Math.max(0, Math.min(v, cap)) : 0
  )
  // 视口非有限/非正时 cap 当 0：h*0.4 为 NaN 会污染整组 insets 成 NaN
  const capH = Number.isFinite(h) && h > 0 ? h * 0.4 : 0
  const capW = Number.isFinite(w) && w > 0 ? w * 0.4 : 0
  return {
    top: one(i.top, capH),
    right: one(i.right, capW),
    bottom: one(i.bottom, capH),
    left: one(i.left, capW),
  }
}

/** 缩进之后的可用矩形。全部 UI 排版都在这个矩形里做 */
export function insetRect(
  w: number, h: number, i: Insets,
): { x: number; y: number; w: number; h: number } {
  // 非有限 insets/尺寸当 0、宽高夹回 >=0：生 raw 值进来时 NaN 会污染整块排版，
  // insets 之和超过视口时负宽高会让 touchLayout 的夹取区间变空。
  const num = (v: number): number => (Number.isFinite(v) ? v : 0)
  const left = num(i.left)
  const right = num(i.right)
  const top = num(i.top)
  const bottom = num(i.bottom)
  const vw = num(w)
  const vh = num(h)
  return {
    x: left,
    y: top,
    w: Math.max(0, vw - left - right),
    h: Math.max(0, vh - top - bottom),
  }
}

/**
 * 从浏览器读一次安全区。
 *
 * canvas 里拿不到 CSS 的 `env()`，只能塞一个隐藏元素、把四个 env 写进它的
 * padding，再读回计算后的值——这是目前唯一可靠的读法。
 *
 * **每次窗口尺寸变化都要重读**：横竖屏切换时四条边的值会整个换位置。
 */
export function readInsets(w: number, h: number): Insets {
  const forced = parseInsetsParam(window.location.search)
  if (forced) {
    const i = clampInsets(forced, w, h)
    // **调试覆盖也要写进 CSS 变量**。只改 canvas 那侧的话，DOM 覆盖层
    // （任务栏、菜单、聊天框）让开的仍然是真实的 env()（无头下全是 0），
    // 截出来的图和真机对不上，等于白验
    const root = document.documentElement.style
    root.setProperty('--sa-t', `${i.top}px`)
    root.setProperty('--sa-r', `${i.right}px`)
    root.setProperty('--sa-b', `${i.bottom}px`)
    root.setProperty('--sa-l', `${i.left}px`)
    return i
  }
  // canvas 里读不到 CSS 的 var()/env()，只能塞一个隐藏元素、把四个值写进
  // 它的 padding 再读回来——这是目前唯一可靠的读法
  const probe = document.createElement('div')
  probe.style.cssText = [
    'position:fixed', 'top:0', 'left:0', 'width:0', 'height:0',
    'visibility:hidden', 'pointer-events:none',
    'padding-top:var(--sa-t)', 'padding-right:var(--sa-r)',
    'padding-bottom:var(--sa-b)', 'padding-left:var(--sa-l)',
  ].join(';')
  document.body.append(probe)
  const cs = getComputedStyle(probe)
  const raw: Insets = {
    top: parseFloat(cs.paddingTop),
    right: parseFloat(cs.paddingRight),
    bottom: parseFloat(cs.paddingBottom),
    left: parseFloat(cs.paddingLeft),
  }
  probe.remove()
  return clampInsets(raw, w, h)
}
