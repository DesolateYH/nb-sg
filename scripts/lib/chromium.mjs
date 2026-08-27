import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/**
 * 找一个能起无头实例的 Chromium。
 *
 * **这份原来有三个副本**（shot.mjs / perf.mjs / browser-check.mjs），
 * 其中 browser-check 那份甚至写死了一个版本号的绝对路径。三份各自过期，
 * 表现都一样：`CDP 连不上` —— 而那句话看着像网络问题，实际上是
 * 「起的根本不是我们想要的那个浏览器」。
 *
 * 两条要点：
 *   1. **新旧目录结构都要认。** Playwright 从 chromium-1234 那一版起改成了
 *      `chrome-mac-arm64/Google Chrome for Testing.app`，只认老路径会一路掉到
 *      /Applications/Google Chrome —— 那是用户日常在用的浏览器，起 headless
 *      实例常和已经跑着的那个抢 profile
 *   2. **按版本号数字排序**，不按字符串：'chromium-99' 的字符串序大于
 *      'chromium-1234'，按字符串排会永远挑到最老的那个
 */
export function findChromium() {
  const cache = join(process.env.HOME ?? '', 'Library/Caches/ms-playwright')
  if (existsSync(cache)) {
    const dirs = readdirSync(cache)
      .filter((d) => /^chromium-\d+$/.test(d))
      .sort((a, b) => Number(a.slice(9)) - Number(b.slice(9)))
      .reverse()
    for (const dir of dirs) {
      for (const rel of [
        'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        'chrome-mac/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
      ]) {
        const p = join(cache, dir, rel)
        if (existsSync(p)) return p
      }
    }
  }
  for (const p of [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ]) if (existsSync(p)) return p
  throw new Error('找不到 Chromium/Chrome，装一个或改 scripts/lib/chromium.mjs')
}
