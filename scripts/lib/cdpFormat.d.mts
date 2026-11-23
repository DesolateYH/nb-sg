export interface CdpFormatted { kind: 'log' | 'error'; text: string }
export function formatCdpMessage(m: unknown, opts?: { style?: 'bracket' | 'guide' }): CdpFormatted | null
