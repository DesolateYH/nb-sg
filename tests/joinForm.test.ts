import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const html = readFileSync(
  fileURLToPath(new URL('../client/index.html', import.meta.url)),
  'utf8',
)

function tagOf(re: RegExp): string {
  const m = html.match(re)
  expect(m, `没在 index.html 里找到 ${re}`).not.toBeNull()
  return m![0]
}

/**
 * 这一组守的是同一个不变量：**入场表单在 main.ts 执行之前不能被原生提交。**
 *
 * 踩过的坑：冷缓存下「进入游戏」按钮 t+3.2s 就出现在页面上，而 1.29MB 的
 * bundle 要到 t+12.3s 才执行完 —— 中间 9 秒里按钮能点，但没有任何 JS 拦
 * submit。点下去就是浏览器原生 GET 提交（URL 变成 ?cls=jianshi，因为
 * #nickname 没有 name 属性），页面整个刷新、昵称被清空，看起来就是
 * 「卡住了，还得再输一遍名字点第二次」。第二次能进只是因为 JS 已经进了缓存。
 */
describe('入场表单在 JS 就绪前不可提交', () => {
  it('<form> 上有 onsubmit="return false" —— 内联属性在解析时就生效', () => {
    expect(tagOf(/<form id="join"[^>]*>/)).toContain('onsubmit="return false"')
  })

  it('提交按钮默认 disabled —— disabled 的按钮点了不会派发 submit', () => {
    expect(tagOf(/<button[^>]*type="submit"[^>]*>/)).toContain('disabled')
  })

  it('提交按钮有 id，好让 main.ts 接管后放开它', () => {
    expect(tagOf(/<button[^>]*type="submit"[^>]*>/)).toContain('id="join-submit"')
  })

  it('禁用态有对应样式，不然看着像坏了', () => {
    expect(html).toMatch(/#join button:disabled/)
  })
})
