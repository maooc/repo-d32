import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { LogLevel } from '@/types'

const STORAGE_KEY = 'log-filter-state'

interface SavedFilterState {
  selectedLevels: LogLevel[]
  keyword: string
  showExpandedOnly: boolean
}

export const useFilterStore = defineStore('filter', () => {
  const selectedLevels = ref<LogLevel[]>(['info', 'warn', 'error'])
  const keyword = ref('')
  const highlightKeyword = ref('')
  const showExpandedOnly = ref(false)
  const scrollToId = ref<number | null>(null)

  function restoreFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as SavedFilterState
        selectedLevels.value = parsed.selectedLevels || ['info', 'warn', 'error']
        keyword.value = parsed.keyword || ''
        highlightKeyword.value = parsed.keyword || ''
        showExpandedOnly.value = parsed.showExpandedOnly || false
      }
    } catch (e) {
      console.error('Failed to restore filter state:', e)
    }
  }

  function saveToStorage() {
    try {
      const state: SavedFilterState = {
        selectedLevels: selectedLevels.value,
        keyword: keyword.value,
        showExpandedOnly: showExpandedOnly.value
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      console.error('Failed to save filter state:', e)
    }
  }

  function toggleLevel(level: LogLevel) {
    const index = selectedLevels.value.indexOf(level)
    if (index > -1) {
      if (selectedLevels.value.length > 1) {
        selectedLevels.value.splice(index, 1)
      }
    } else {
      selectedLevels.value.push(level)
    }
    saveToStorage()
  }

  function setKeyword(value: string) {
    keyword.value = value
    saveToStorage()
  }

  function setHighlightKeyword(value: string) {
    highlightKeyword.value = value
  }

  function toggleShowExpandedOnly() {
    showExpandedOnly.value = !showExpandedOnly.value
    saveToStorage()
  }

  function setScrollToId(id: number | null) {
    scrollToId.value = id
  }

  function reset() {
    selectedLevels.value = ['info', 'warn', 'error']
    keyword.value = ''
    highlightKeyword.value = ''
    showExpandedOnly.value = false
    scrollToId.value = null
    saveToStorage()
  }

  return {
    selectedLevels,
    keyword,
    highlightKeyword,
    showExpandedOnly,
    scrollToId,
    restoreFromStorage,
    saveToStorage,
    toggleLevel,
    setKeyword,
    setHighlightKeyword,
    toggleShowExpandedOnly,
    setScrollToId,
    reset
  }
})
