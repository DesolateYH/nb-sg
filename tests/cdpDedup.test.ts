import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const scripts = ['scripts/browser-check.mjs', 'scripts/guide-check.mjs', 'scripts/shot.mjs', 'scripts/perf.mjs', 'scripts/reconnect-check.mjs']

describe('CDP 轮询只有一处实现', () => {
  it.each(scripts)('%s 复用 waitForCdpPage，不再各抄一份轮询', (f) => {
    const src = readFileSync(f, 'utf8')
    expect(src, `${f} 未复用共享轮询`).toContain('waitForCdpPage')
    expect(src, `${f} 仍有自己的 /json/list 轮询`).not.toContain('/json/list')
  })
})
