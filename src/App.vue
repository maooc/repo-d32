<template>
  <div class="app-container">
    <header class="app-header">
      <h1>大数据日志表格</h1>
      <span class="subtitle">Vue 3 + TypeScript + Vite + Pinia + 可变行高虚拟滚动</span>
    </header>
    
    <div class="app-main">
      <div class="main-content" :class="{ 'with-panel': showErrorPanel }">
        <FilterToolbar />
        
        <div class="table-container">
          <VirtualScroll
            ref="virtualScrollRef"
            :items="filteredLogs"
            :item-component="LogItemComponent"
            :item-props="logItemProps"
            :estimated-height="60"
            @scroll="handleScroll"
            @measure="handleMeasure"
          />
        </div>
        
        <MeasurementPanel />
      </div>
      
      <ErrorDetailPanel v-if="showErrorPanel" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick, markRaw } from 'vue'
import type { Component } from 'vue'
import { useLogDataStore, useFilterStore, useExpandStore, useVirtualScrollStore } from '@/stores'
import LogItem from '@/components/LogItem.vue'
import FilterToolbar from '@/components/FilterToolbar.vue'
import ErrorDetailPanel from '@/components/ErrorDetailPanel.vue'
import MeasurementPanel from '@/components/MeasurementPanel.vue'
import VirtualScroll from '@/components/VirtualScroll.vue'
import type { LogEntry } from '@/types'

const logDataStore = useLogDataStore()
const filterStore = useFilterStore()
const expandStore = useExpandStore()
const virtualScrollStore = useVirtualScrollStore()

const virtualScrollRef = ref<InstanceType<typeof VirtualScroll> | null>(null)
const LogItemComponent: Component = markRaw(LogItem)

onMounted(() => {
  logDataStore.loadMockData()
  filterStore.restoreFromStorage()
  expandStore.restoreFromStorage()
})

const showErrorPanel = computed(() => expandStore.selectedErrorId !== null)

const logItemProps = computed(() => ({
  keyword: filterStore.keyword
}))

const filteredLogs = computed(() => {
  let logs = logDataStore.logs

  if (filterStore.selectedLevels.length > 0) {
    logs = logs.filter(log => filterStore.selectedLevels.includes(log.level))
  }

  if (filterStore.keyword && filterStore.keyword.trim()) {
    const keyword = filterStore.keyword.trim().toLowerCase()
    logs = logs.filter(log => 
      log.summary.toLowerCase().includes(keyword) ||
      log.detail.toLowerCase().includes(keyword) ||
      log.serviceName.toLowerCase().includes(keyword)
    )
  }

  if (filterStore.showExpandedOnly) {
    logs = logs.filter(log => expandStore.isExpanded(log.id))
  }

  virtualScrollStore.setTotalItems(logs.length)
  
  return logs
})

function handleScroll(offset: number) {
  virtualScrollStore.setScrollOffset(offset)
}

function handleMeasure(index: number, height: number) {
  virtualScrollStore.setHeight(index, height)
}

watch(() => filterStore.scrollToId, (id) => {
  if (id !== null && virtualScrollRef.value) {
    const index = filteredLogs.value.findIndex((log: LogEntry) => log.id === id)
    if (index !== -1) {
      virtualScrollRef.value.scrollToIndex(index)
    }
    nextTick(() => {
      filterStore.setScrollToId(null)
    })
  }
})

watch(() => expandStore.expandedIds, () => {
  if (virtualScrollRef.value) {
    virtualScrollRef.value.clearCache()
  }
}, { deep: true })

watch(() => filterStore.showExpandedOnly, () => {
  if (virtualScrollRef.value) {
    virtualScrollRef.value.clearCache()
  }
})

watch([() => filterStore.selectedLevels, () => filterStore.keyword], () => {
  if (virtualScrollRef.value) {
    virtualScrollRef.value.clearCache()
  }
})
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.app-header {
  padding: 16px 24px;
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-header h1 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.app-header .subtitle {
  font-size: 13px;
  color: #6b7280;
  padding: 4px 12px;
  background-color: #f3f4f6;
  border-radius: 4px;
}

.app-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-content.with-panel {
  flex: 0 0 calc(100% - 400px);
}

.table-container {
  flex: 1;
  overflow: hidden;
  background-color: #fff;
}
</style>
