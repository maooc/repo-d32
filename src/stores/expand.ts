import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'log-expanded-state'

export const useExpandStore = defineStore('expand', () => {
  const expandedIds = ref<Set<number>>(new Set())
  const selectedErrorId = ref<number | null>(null)

  const expandedCount = computed(() => expandedIds.value.size)

  function restoreFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as number[]
        expandedIds.value = new Set(parsed)
      }
    } catch (e) {
      console.error('Failed to restore expanded state:', e)
    }
  }

  function saveToStorage() {
    try {
      const ids = Array.from(expandedIds.value)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch (e) {
      console.error('Failed to save expanded state:', e)
    }
  }

  function toggle(id: number) {
    if (expandedIds.value.has(id)) {
      expandedIds.value.delete(id)
    } else {
      expandedIds.value.add(id)
    }
    saveToStorage()
  }

  function expand(id: number) {
    expandedIds.value.add(id)
    saveToStorage()
  }

  function collapse(id: number) {
    expandedIds.value.delete(id)
    saveToStorage()
  }

  function expandAll() {
    // 展开所有可能性能问题太大，这里不实现
  }

  function collapseAll() {
    expandedIds.value.clear()
    saveToStorage()
  }

  function isExpanded(id: number): boolean {
    return expandedIds.value.has(id)
  }

  function selectErrorLog(id: number | null) {
    selectedErrorId.value = id
  }

  return {
    expandedIds,
    expandedCount,
    selectedErrorId,
    restoreFromStorage,
    saveToStorage,
    toggle,
    expand,
    collapse,
    collapseAll,
    isExpanded,
    selectErrorLog
  }
})
