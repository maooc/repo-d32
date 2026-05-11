export type LogLevel = 'info' | 'warn' | 'error'

export interface LogEntry {
  id: number
  level: LogLevel
  serviceName: string
  timestamp: number
  summary: string
  detail: string
  stackTrace?: string
}

export interface VirtualScrollMeasurement {
  estimatedHeight: number
  measuredCount: number
  scrollOffset: number
  visibleCount: number
  totalCount: number
}

export interface FilterState {
  selectedLevels: LogLevel[]
  keyword: string
  showExpandedOnly: boolean
  scrollToId: number | null
}

export interface HeightCache {
  [key: number]: number
}
