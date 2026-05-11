<template>
  <div
    ref="containerRef"
    class="virtual-scroll-container"
    @scroll="handleScroll"
  >
    <div
      class="virtual-scroll-content"
      :style="{ paddingTop: paddingTop + 'px', paddingBottom: paddingBottom + 'px' }"
    >
      <div
        v-for="(item, index) in visibleItems"
        :key="item[indexKey]"
        :data-index="startIndex + index"
        class="virtual-scroll-item"
        :style="getItemStyle(startIndex + index)"
      >
        <component :is="itemComponent" :item="item" :index="startIndex + index" v-bind="itemProps" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import type { Component } from 'vue'
import { useVirtualScrollStore } from '@/stores'

interface VirtualScrollProps {
  items: any[]
  itemComponent: Component
  itemProps?: Record<string, any>
  indexKey?: string
  estimatedHeight?: number
}

const props = withDefaults(defineProps<VirtualScrollProps>(), {
  indexKey: 'id',
  estimatedHeight: 60
})

const emit = defineEmits<{
  (e: 'scroll', offset: number): void
  (e: 'measure', index: number, height: number): void
  (e: 'visibleRangeChange', start: number, end: number): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const virtualScrollStore = useVirtualScrollStore()

watch(() => props.items.length, (newLen) => {
  virtualScrollStore.setTotalItems(newLen)
}, { immediate: true })

watch(() => props.estimatedHeight, (newHeight) => {
  virtualScrollStore.estimatedItemHeight = newHeight
}, { immediate: true })

const visibleRange = computed(() => {
  const overscan = 5
  let start = 0
  let accumulated = 0

  while (start < virtualScrollStore.totalItems && accumulated + virtualScrollStore.getHeight(start) < virtualScrollStore.scrollOffset) {
    accumulated += virtualScrollStore.getHeight(start)
    start++
  }

  start = Math.max(0, start - overscan)

  let end = start
  let visibleHeight = 0

  while (end < virtualScrollStore.totalItems && visibleHeight < virtualScrollStore.containerHeight + overscan * virtualScrollStore.estimatedItemHeight) {
    visibleHeight += virtualScrollStore.getHeight(end)
    end++
  }

  return {
    start,
    end: Math.min(end, virtualScrollStore.totalItems)
  }
})

const startIndex = computed(() => visibleRange.value.start)
const endIndex = computed(() => visibleRange.value.end)

const visibleItems = computed(() => {
  return props.items.slice(visibleRange.value.start, visibleRange.value.end)
})

function getOffsetForIndex(index: number): number {
  let offset = 0
  for (let i = 0; i < index; i++) {
    offset += virtualScrollStore.getHeight(i)
  }
  return offset
}

const paddingTop = computed(() => getOffsetForIndex(visibleRange.value.start))
const paddingBottom = computed(() => {
  let bottom = 0
  for (let i = visibleRange.value.end; i < virtualScrollStore.totalItems; i++) {
    bottom += virtualScrollStore.getHeight(i)
  }
  return bottom
})

function getItemStyle(index: number) {
  return {
    position: 'absolute' as const,
    top: getOffsetForIndex(index) + 'px',
    left: '0',
    right: '0',
    height: 'auto'
  }
}

function handleScroll() {
  if (!containerRef.value) return
  const offset = containerRef.value.scrollTop
  virtualScrollStore.setScrollOffset(offset)
  emit('scroll', offset)
}

function measureItems() {
  if (!containerRef.value) return
  
  const items = containerRef.value.querySelectorAll('.virtual-scroll-item')
  items.forEach((el) => {
    const indexStr = el.getAttribute('data-index')
    if (indexStr === null) return
    
    const index = parseInt(indexStr, 10)
    const height = el.getBoundingClientRect().height
    
    const cachedHeight = virtualScrollStore.heightCache[index]
    if (cachedHeight === undefined || Math.abs(cachedHeight - height) > 1) {
      virtualScrollStore.setHeight(index, height)
      emit('measure', index, height)
    }
  })
}

watch([() => props.items, startIndex, endIndex], () => {
  nextTick(() => {
    measureItems()
    emit('visibleRangeChange', visibleRange.value.start, visibleRange.value.end)
  })
}, { flush: 'post' })

function updateContainerHeight() {
  if (!containerRef.value) return
  const height = containerRef.value.clientHeight
  virtualScrollStore.setContainerHeight(height)
}

function scrollToIndex(index: number) {
  if (!containerRef.value) return
  const offset = getOffsetForIndex(index)
  containerRef.value.scrollTop = offset
}

function scrollToId(id: number) {
  const index = props.items.findIndex(item => item[props.indexKey] === id)
  if (index !== -1) {
    scrollToIndex(index)
  }
}

function clearCache() {
  virtualScrollStore.clearHeightCache()
}

defineExpose({
  scrollToIndex,
  scrollToId,
  clearCache,
  getHeight: virtualScrollStore.getHeight,
  getOffsetForIndex,
  measuredCount: computed(() => virtualScrollStore.measuredCount),
  totalEstimatedHeight: computed(() => virtualScrollStore.totalEstimatedHeight),
  scrollOffset: computed(() => virtualScrollStore.scrollOffset)
})

onMounted(() => {
  updateContainerHeight()
  window.addEventListener('resize', updateContainerHeight)
  nextTick(() => {
    updateContainerHeight()
    measureItems()
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', updateContainerHeight)
})
</script>

<style scoped>
.virtual-scroll-container {
  height: 100%;
  overflow: auto;
  position: relative;
}

.virtual-scroll-content {
  position: relative;
  width: 100%;
}

.virtual-scroll-item {
  box-sizing: border-box;
  transition: none;
}
</style>
