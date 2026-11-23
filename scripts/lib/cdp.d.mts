export interface CdpPage {
  type?: string
  id?: number
  webSocketDebuggerUrl: string
  [key: string]: unknown
}

export interface WaitForCdpOptions {
  fetchImpl?: (url: string) => Promise<{ json(): Promise<CdpPage[]> }>
  sleep?: (ms: number) => Promise<void>
  attempts?: number
  intervalMs?: number
}

export function waitForCdpPage(port: number, opts?: WaitForCdpOptions): Promise<CdpPage>
