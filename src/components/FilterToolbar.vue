<template>
  <div class="filter-toolbar">
    <div class="filter-section">
      <label class="filter-label">日志级别:</label>
      <div class="level-buttons">
        <button
          v-for="level in levels"
          :key="level"
          class="level-btn"
          :class="{ active: isLevelSelected(level) }"
          @click="toggleLevel(level)"
        >
          {{ level.toUpperCase() }}
        </button>
      </div>
    </div>

    <div class="filter-section">
      <label class="filter-label">关键词搜索:</label>
      <input
        type="text"
        class="search-input"
        v-model="localKeyword"
        placeholder="输入关键词搜索..."
        @input="handleKeywordInput"
      />
    </div>

    <div class="filter-section">
      <label class="filter-label">滚动到 ID:</label>
      <input
        type="number"
        class="scroll-input"
        v-model.number="scrollToInput"
        placeholder="输入日志 ID"
        @keyup.enter="handleScrollTo"
      />
      <button class="scroll-btn" @click="handleScrollTo">
        跳转
      </button>
    </div>

    <div class="filter-section">
      <label class="toggle-checkbox">
        <input
          type="checkbox"
          :checked="showExpandedOnly"
          @change="toggleShowExpandedOnly"
        />
        只看已展开
      </label>
    </div>

    <div class="filter-section actions">
      <button class="action-btn" @click="collapseAll">
        全部收起
      </button>
      <button class="action-btn" @click="resetFilters">
        重置筛选
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { debounce } from '@/utils/debounce'
import { useFilterStore, useExpandStore } from '@/stores'
import type { LogLevel } from '@/types'

const filterStore = useFilterStore()
const expandStore = useExpandStore()

const levels: LogLevel[] = ['info', 'warn', 'error']

const localKeyword = ref(filterStore.keyword)
const scrollToInput = ref<number | null>(null)

const showExpandedOnly = computed(() => filterStore.showExpandedOnly)

function isLevelSelected(level: LogLevel): boolean {
  return filterStore.selectedLevels.includes(level)
}

function toggleLevel(level: LogLevel) {
  filterStore.toggleLevel(level)
}

function updateKeywordForFilter() {
  filterStore.setKeyword(localKeyword.value)
}

function updateKeywordForHighlight() {
  filterStore.setHighlightKeyword(localKeyword.value)
}

const debouncedUpdateKeywordForFilter = debounce(updateKeywordForFilter, 300)

function handleKeywordInput() {
  updateKeywordForHighlight()
  debouncedUpdateKeywordForFilter()
}

function toggleShowExpandedOnly() {
  filterStore.toggleShowExpandedOnly()
}

function handleScrollTo() {
  if (scrollToInput.value !== null && scrollToInput.value > 0) {
    filterStore.setScrollToId(scrollToInput.value)
    scrollToInput.value = null
  }
}

function collapseAll() {
  expandStore.collapseAll()
}

function resetFilters() {
  filterStore.reset()
  localKeyword.value = ''
}

watch(() => filterStore.keyword, (val) => {
  localKeyword.value = val
  filterStore.setHighlightKeyword(val)
})
</script>

<style scoped>
.filter-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  white-space: nowrap;
}

.level-buttons {
  display: flex;
  gap: 4px;
}

.level-btn {
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #d1d5db;
  background-color: #fff;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
}

.level-btn:hover {
  background-color: #f3f4f6;
}

.level-btn.active {
  color: #fff;
  border-color: #3b82f6;
  background-color: #3b82f6;
}

.search-input,
.scroll-input {
  padding: 6px 10px;
  font-size: 13px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  outline: none;
  transition: border-color 0.15s;
}

.search-input {
  width: 200px;
}

.scroll-input {
  width: 120px;
}

.search-input:focus,
.scroll-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.scroll-btn,
.action-btn {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #d1d5db;
  background-color: #f9fafb;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
}

.scroll-btn:hover,
.action-btn:hover {
  background-color: #f3f4f6;
}

.toggle-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
}

.toggle-checkbox input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.actions {
  margin-left: auto;
  gap: 8px;
}
</style>
