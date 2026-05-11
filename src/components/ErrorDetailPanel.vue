<template>
  <div class="error-detail-panel" v-if="selectedErrorLog">
    <div class="panel-header">
      <h3>错误详情</h3>
      <button class="close-btn" @click="closePanel">×</button>
    </div>
    
    <div class="panel-content">
      <div class="info-section">
        <div class="info-row">
          <span class="info-label">日志 ID:</span>
          <span class="info-value">{{ selectedErrorLog.id }}</span>
        </div>
        
        <div class="info-row">
          <span class="info-label">级别:</span>
          <span class="info-value level-error">ERROR</span>
        </div>
        
        <div class="info-row">
          <span class="info-label">服务:</span>
          <span class="info-value">{{ selectedErrorLog.serviceName }}</span>
        </div>
        
        <div class="info-row">
          <span class="info-label">时间:</span>
          <span class="info-value">{{ formattedTime }}</span>
        </div>
      </div>
      
      <div class="section">
        <h4>摘要</h4>
        <div class="summary-content">{{ selectedErrorLog.summary }}</div>
      </div>
      
      <div class="section">
        <h4>详情</h4>
        <div class="detail-content">{{ selectedErrorLog.detail }}</div>
      </div>
      
      <div class="section stack-section">
        <h4>堆栈跟踪</h4>
        <div class="stack-content">
          <pre>{{ selectedErrorLog.stackTrace }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useLogDataStore, useExpandStore } from '@/stores'
import type { LogEntry } from '@/types'

const logDataStore = useLogDataStore()
const expandStore = useExpandStore()

const selectedErrorLog = computed<LogEntry | undefined>(() => {
  if (expandStore.selectedErrorId === null) return undefined
  return logDataStore.getLogById(expandStore.selectedErrorId)
})

const formattedTime = computed(() => {
  if (!selectedErrorLog.value) return ''
  const date = new Date(selectedErrorLog.value.timestamp)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
})

function closePanel() {
  expandStore.selectErrorLog(null)
}
</script>

<style scoped>
.error-detail-panel {
  width: 400px;
  height: 100%;
  background-color: #fff;
  border-left: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
}

.panel-header h3 {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.close-btn {
  width: 24px;
  height: 24px;
  border: none;
  background-color: transparent;
  font-size: 20px;
  color: #6b7280;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.15s;
}

.close-btn:hover {
  background-color: #e5e7eb;
  color: #374151;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.info-section {
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 16px;
}

.info-row {
  display: flex;
  padding: 4px 0;
}

.info-label {
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  width: 70px;
  flex-shrink: 0;
}

.info-value {
  font-size: 13px;
  color: #374151;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}

.info-value.level-error {
  color: #ef4444;
  font-weight: 600;
}

.section {
  margin-bottom: 16px;
}

.section h4 {
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.summary-content {
  font-size: 13px;
  color: #1f2937;
  line-height: 1.5;
  padding: 10px 12px;
  background-color: #f9fafb;
  border-radius: 4px;
}

.detail-content {
  font-size: 13px;
  color: #4b5563;
  line-height: 1.6;
  padding: 10px 12px;
  background-color: #f9fafb;
  border-radius: 4px;
  white-space: pre-wrap;
}

.stack-section {
  margin-bottom: 0;
}

.stack-content {
  background-color: #1f2937;
  border-radius: 4px;
  padding: 12px;
  overflow-x: auto;
}

.stack-content pre {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 12px;
  color: #e5e7eb;
  line-height: 1.5;
  margin: 0;
  white-space: pre;
}
</style>
