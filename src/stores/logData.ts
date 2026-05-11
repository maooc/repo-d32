import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LogEntry } from '@/types'
import { generateMockLogs } from '@/utils/mockData'

const TOTAL_LOGS = 50000

export const useLogDataStore = defineStore('logData', () => {
  const logs = ref<LogEntry[]>([])
  const isLoaded = ref(false)

  const logMap = computed(() => {
    const map = new Map<number, LogEntry>()
    logs.value.forEach(log => map.set(log.id, log))
    return map
  })

  function loadMockData() {
    if (isLoaded.value) return
    logs.value = generateMockLogs(TOTAL_LOGS)
    isLoaded.value = true
  }

  function getLogById(id: number): LogEntry | undefined {
    return logMap.value.get(id)
  }

  return {
    logs,
    isLoaded,
    logMap,
    loadMockData,
    getLogById
  }
})
