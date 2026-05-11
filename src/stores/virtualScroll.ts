import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { HeightCache } from '@/types'

export const useVirtualScrollStore = defineStore('virtualScroll', () => {
  const heightCache = ref<HeightCache>({})
  const estimatedItemHeight = ref(60)
  const scrollOffset = ref(0)
  const containerHeight = ref(0)
  const totalItems = ref(0)

  const measuredCount = computed(() => Object.keys(heightCache.value).length)

  const totalEstimatedHeight = computed(() => {
    let total = 0
    let cachedCount = 0
    
    for (const key in heightCache.value) {
      total += heightCache.value[key]
      cachedCount++
    }
    
    total += (totalItems.value - cachedCount) * estimatedItemHeight.value
    return total
  })

  function setContainerHeight(height: number) {
    containerHeight.value = height
  }

  function setTotalItems(count: number) {
    totalItems.value = count
  }

  function setScrollOffset(offset: number) {
    scrollOffset.value = offset
  }

  function setHeight(index: number, height: number) {
    heightCache.value[index] = height
  }

  function getHeight(index: number): number {
    return heightCache.value[index] ?? estimatedItemHeight.value
  }

  function clearHeightCache() {
    heightCache.value = {}
  }

  function getOffsetForIndex(index: number): number {
    let offset = 0
    for (let i = 0; i < index; i++) {
      offset += getHeight(i)
    }
    return offset
  }

  function getVisibleRange(): { start: number; end: number } {
    const overscan = 5
    let start = 0
    let accumulated = 0

    while (start < totalItems.value && accumulated + getHeight(start) < scrollOffset.value) {
      accumulated += getHeight(start)
      start++
    }

    start = Math.max(0, start - overscan)

    let end = start
    let visibleHeight = 0
    accumulated = getOffsetForIndex(start)

    while (end < totalItems.value && visibleHeight < containerHeight.value + overscan * estimatedItemHeight.value) {
      visibleHeight += getHeight(end)
      end++
    }

    return {
      start,
      end: Math.min(end, totalItems.value)
    }
  }

  function getItemStyle(index: number): { top: number; height: number } {
    const top = getOffsetForIndex(index)
    const height = getHeight(index)
    return { top, height }
  }

  return {
    heightCache,
    estimatedItemHeight,
    scrollOffset,
    containerHeight,
    totalItems,
    measuredCount,
    totalEstimatedHeight,
    setContainerHeight,
    setTotalItems,
    setScrollOffset,
    setHeight,
    getHeight,
    clearHeightCache,
    getOffsetForIndex,
    getVisibleRange,
    getItemStyle
  }
})
