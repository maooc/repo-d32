<template>
  <div class="measurement-panel">
    <h4>虚拟列表测量信息</h4>
    <div class="measurement-grid">
      <div class="measurement-item">
        <span class="measurement-label">容器高度:</span>
        <span class="measurement-value">{{ containerHeight.toFixed(0) }}px</span>
      </div>
      <div class="measurement-item">
        <span class="measurement-label">当前滚动偏移:</span>
        <span class="measurement-value">{{ scrollOffset.toFixed(0) }}px</span>
      </div>
      <div class="measurement-item">
        <span class="measurement-label">估算总高度:</span>
        <span class="measurement-value">{{ totalEstimatedHeight.toFixed(0) }}px</span>
      </div>
      <div class="measurement-item">
        <span class="measurement-label">已测量行数:</span>
        <span class="measurement-value">{{ measuredCount }} / {{ totalItems }}</span>
      </div>
      <div class="measurement-item">
        <span class="measurement-label">可见范围:</span>
        <span class="measurement-value">{{ visibleStart }} - {{ visibleEnd }}</span>
      </div>
      <div class="measurement-item">
        <span class="measurement-label">已展开数量:</span>
        <span class="measurement-value">{{ expandedCount }}</span>
      </div>
      <div class="measurement-item">
        <span class="measurement-label">估算行高:</span>
        <span class="measurement-value">{{ estimatedItemHeight }}px</span>
      </div>
      <div class="measurement-item">
        <span class="measurement-label">缓存数量:</span>
        <span class="measurement-value">{{ cacheCount }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useVirtualScrollStore, useExpandStore } from '@/stores'

const virtualScrollStore = useVirtualScrollStore()
const expandStore = useExpandStore()

const containerHeight = computed(() => virtualScrollStore.containerHeight)
const scrollOffset = computed(() => virtualScrollStore.scrollOffset)
const totalEstimatedHeight = computed(() => virtualScrollStore.totalEstimatedHeight)
const measuredCount = computed(() => virtualScrollStore.measuredCount)
const totalItems = computed(() => virtualScrollStore.totalItems)
const estimatedItemHeight = computed(() => virtualScrollStore.estimatedItemHeight)
const expandedCount = computed(() => expandStore.expandedCount)
const cacheCount = computed(() => Object.keys(virtualScrollStore.heightCache).length)

const visibleStart = ref(0)
const visibleEnd = ref(0)

function updateVisibleRange() {
  const range = virtualScrollStore.getVisibleRange()
  visibleStart.value = range.start
  visibleEnd.value = range.end
}

let intervalId: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  updateVisibleRange()
  intervalId = setInterval(updateVisibleRange, 50)
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})

watch(
  [
    () => virtualScrollStore.scrollOffset,
    () => virtualScrollStore.containerHeight,
    () => virtualScrollStore.totalItems
  ],
  () => {
    updateVisibleRange()
  },
  { immediate: true }
)
</script>

<style scoped>
.measurement-panel {
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;
  padding: 12px 16px;
}

.measurement-panel h4 {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  margin: 0 0 10px 0;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.measurement-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px 16px;
}

.measurement-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.measurement-label {
  font-size: 12px;
  color: #64748b;
}

.measurement-value {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  background-color: #fff;
  padding: 2px 8px;
  border-radius: 3px;
  border: 1px solid #e2e8f0;
}
</style>
