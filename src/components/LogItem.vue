<template>
  <div
    class="log-item"
    :class="`level-${log.level}`"
    @click="handleClick"
  >
    <div class="log-header" @click.stop="toggleExpand">
      <span class="log-expand-icon">{{ isExpanded ? '▼' : '▶' }}</span>
      <span class="log-id">{{ log.id }}</span>
      <span class="log-level" :class="`level-${log.level}`">
        {{ levelLabel }}
      </span>
      <span class="log-service">{{ log.serviceName }}</span>
      <span class="log-time">{{ formattedTime }}</span>
    </div>
    
    <div class="log-summary">
      <HighlightText :text="log.summary" :keyword="highlightKeyword" />
    </div>
    
    <div v-if="isExpanded" class="log-detail">
      <h4>详情</h4>
      <p>
        <HighlightText :text="log.detail" :keyword="highlightKeyword" />
      </p>
      
      <div v-if="log.stackTrace" class="log-stack-trace">
        <h4>堆栈跟踪 <span class="click-hint">(点击右侧面板查看完整信息)</span></h4>
        <pre><HighlightText :text="log.stackTrace" :keyword="highlightKeyword" /></pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h } from 'vue'
import type { LogEntry } from '@/types'
import { useExpandStore, useFilterStore } from '@/stores'

interface LogItemProps {
  item: LogEntry
  index?: number
}

const props = defineProps<LogItemProps>()

const expandStore = useExpandStore()
const filterStore = useFilterStore()

const log = computed(() => props.item)
const highlightKeyword = computed(() => filterStore.highlightKeyword)
const isExpanded = computed(() => expandStore.isExpanded(log.value.id))

const levelLabel = computed(() => {
  const map: Record<string, string> = {
    info: 'INFO',
    warn: 'WARN',
    error: 'ERROR'
  }
  return map[log.value.level]
})

const formattedTime = computed(() => {
  const date = new Date(log.value.timestamp)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
})

function toggleExpand() {
  expandStore.toggle(log.value.id)
}

function handleClick(e: MouseEvent) {
  if (log.value.level === 'error') {
    expandStore.selectErrorLog(log.value.id)
  }
}

const HighlightText = defineComponent({
  name: 'HighlightText',
  props: {
    text: { type: String, required: true },
    keyword: { type: String, default: '' }
  },
  setup(props) {
    return () => {
      const keyword = props.keyword?.trim()
      if (!keyword) {
        return h('span', { class: 'highlight-text' }, props.text)
      }

      const keywordLower = keyword.toLowerCase()
      const text = props.text
      const result: any[] = []
      let lastIndex = 0
      let currentIndex = 0

      while (currentIndex < text.length) {
        const foundIndex = text.toLowerCase().indexOf(keywordLower, currentIndex)
        
        if (foundIndex === -1) {
          if (lastIndex < text.length) {
            result.push(text.slice(lastIndex))
          }
          break
        }

        if (foundIndex > lastIndex) {
          result.push(text.slice(lastIndex, foundIndex))
        }

        const matchedText = text.slice(foundIndex, foundIndex + keyword.length)
        result.push(
          h('span', { class: 'highlight', key: `match-${foundIndex}` }, matchedText)
        )

        currentIndex = foundIndex + keyword.length
        lastIndex = currentIndex
      }

      return h('span', { class: 'highlight-text' }, result)
    }
  }
})
</script>

<style scoped>
.log-item {
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
  cursor: pointer;
  transition: background-color 0.15s;
}

.log-item:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.log-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  user-select: none;
}

.log-expand-icon {
  font-size: 12px;
  color: #6b7280;
  width: 16px;
  text-align: center;
}

.log-id {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 12px;
  color: #6b7280;
  min-width: 60px;
}

.log-level {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  text-transform: uppercase;
}

.log-service {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 13px;
  color: #374151;
  background-color: #f3f4f6;
  padding: 2px 6px;
  border-radius: 3px;
}

.log-time {
  font-size: 12px;
  color: #6b7280;
}

.log-summary {
  font-size: 14px;
  color: #1f2937;
  line-height: 1.5;
  padding-left: 28px;
}

.log-detail {
  margin-top: 12px;
  padding: 12px;
  background-color: #f9fafb;
  border-radius: 6px;
  margin-left: 28px;
}

.log-detail h4 {
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.log-detail p {
  font-size: 13px;
  color: #4b5563;
  line-height: 1.6;
  white-space: pre-wrap;
}

.log-stack-trace {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.log-stack-trace .click-hint {
  font-weight: normal;
  color: #9ca3af;
  font-size: 11px;
}

.log-stack-trace pre {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 12px;
  color: #ef4444;
  background-color: #fef2f2;
  padding: 8px 12px;
  border-radius: 4px;
  overflow-x: auto;
  line-height: 1.5;
  margin: 0;
  white-space: pre;
}

.level-info {
  color: #10b981;
}

.level-warn {
  color: #f59e0b;
}

.level-error {
  color: #ef4444;
}

:deep(.highlight) {
  background-color: #fef08a;
  padding: 0 3px;
  border-radius: 3px;
  font-weight: 600;
  color: #854d0e;
  border: 1px solid #facc15;
}
</style>
