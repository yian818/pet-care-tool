<template>
  <div class="history-view">
    <h2>📊 历史记录</h2>
    
    <!-- 筛选条件 -->
    <div class="filter-section">
      <h3>筛选条件</h3>
      <form @submit.prevent="applyFilter" class="filter-form">
        <div class="form-group">
          <label for="filter-pet">宠物</label>
          <select id="filter-pet" v-model="filter.petId" class="form-control">
            <option value="">全部宠物</option>
            <option v-for="pet in pets" :key="pet.id" :value="pet.id">
              {{ pet.name }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label for="filter-type">打卡类型</label>
          <select id="filter-type" v-model="filter.type" class="form-control">
            <option value="">全部类型</option>
            <option value="feed">喂食</option>
            <option value="bath">洗澡</option>
            <option value="deworm">驱虫</option>
          </select>
        </div>
        <div class="form-group">
          <label for="filter-start-date">开始日期</label>
          <input 
            id="filter-start-date" 
            v-model="filter.startDate" 
            type="date" 
            class="form-control"
            :max="filter.endDate || today"
          />
        </div>
        <div class="form-group">
          <label for="filter-end-date">结束日期</label>
          <input 
            id="filter-end-date" 
            v-model="filter.endDate" 
            type="date" 
            class="form-control"
            :min="filter.startDate"
            :max="today"
          />
        </div>
        <div class="filter-actions">
          <button type="submit" class="btn btn-primary" :disabled="isLoading">
            <span v-if="isLoading">查询中...</span>
            <span v-else>查询</span>
          </button>
          <button type="button" class="btn btn-secondary" @click="resetFilter" :disabled="isLoading">
            重置
          </button>
        </div>
      </form>
      
      <!-- 快速筛选 -->
      <div class="quick-filters" v-if="pets.length > 0">
        <span class="quick-filter-label">快速筛选：</span>
        <button 
          v-for="quickFilter in quickFilters" 
          :key="quickFilter.value"
          type="button" 
          class="btn btn-sm"
          :class="{'btn-primary': isQuickFilterActive(quickFilter.value), 'btn-secondary': !isQuickFilterActive(quickFilter.value)}"
          @click="applyQuickFilter(quickFilter.value)"
          :disabled="isLoading"
        >
          {{ quickFilter.label }}
        </button>
      </div>
    </div>
    
    <!-- 记录统计 -->
    <div v-if="!isLoading && filteredCheckins.length > 0" class="stats-summary">
      <p>共找到 <strong>{{ filteredCheckins.length }}</strong> 条记录</p>
      <div class="type-stats">
        <span v-if="feedCount > 0" class="type-stat feed">
          🍖 喂食: {{ feedCount }}
        </span>
        <span v-if="bathCount > 0" class="type-stat bath">
          🛁 洗澡: {{ bathCount }}
        </span>
        <span v-if="dewormCount > 0" class="type-stat deworm">
          💊 驱虫: {{ dewormCount }}
        </span>
      </div>
    </div>
    
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-state">
      <div class="loading-icon">⏳</div>
      <p>加载中...</p>
    </div>
    
    <!-- 历史记录列表 -->
    <div v-else-if="filteredCheckins.length > 0" class="history-list">
      <div 
        v-for="checkin in filteredCheckins" 
        :key="checkin.id" 
        class="history-item"
        :class="checkin.type"
      >
        <div class="history-header">
          <span class="history-pet">{{ getPetName(checkin.petId) }}</span>
          <span class="history-type" :class="checkin.type">
            {{ getCheckinTypeIcon(checkin.type) }} {{ getCheckinTypeName(checkin.type) }}
          </span>
        </div>
        <div class="history-date">📅 {{ formatDateTime(checkin.date, checkin.time) }}</div>
        <div v-if="checkin.note" class="history-note">📝 {{ checkin.note }}</div>
        <div class="history-actions">
          <button 
            class="btn btn-danger btn-sm" 
            @click="confirmDeleteCheckin(checkin)"
            :disabled="isDeleting"
          >
            <span v-if="isDeleting === checkin.id">删除中...</span>
            <span v-else>删除</span>
          </button>
        </div>
      </div>
    </div>
    <div v-else-if="!isLoading" class="empty-state">
      <div class="empty-icon">📭</div>
      <h3>暂无打卡记录</h3>
      <p>请先<a @click="goToCheckin">打卡</a>或调整筛选条件。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed, onUnmounted, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { 
  getPets, 
  getCheckinsByFilter, 
  deleteCheckin 
} from '../utils/storage'
import { showSuccess, showError, showWarning } from '../utils/message'

const router = useRouter()

const isLoading = ref(false)
const isDeleting = ref(null)
const pets = shallowRef([])
const filteredCheckins = ref([])
const today = new Date().toISOString().split('T')[0]

const filter = reactive({
  petId: '',
  type: '',
  startDate: '',
  endDate: ''
})

// 快速筛选选项
const quickFilters = [
  { label: '今天', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '全部', value: 'all' }
]

const currentQuickFilter = ref('')

// 使用 Map 缓存宠物名称查找，优化性能
const petNameCache = computed(() => {
  const cache = new Map()
  pets.value.forEach(pet => {
    cache.set(pet.id, pet.name)
  })
  return cache
})

// 计算各类打卡数量 - 使用 computed 缓存结果
const feedCount = computed(() => {
  return filteredCheckins.value.filter(c => c.type === 'feed').length
})

const bathCount = computed(() => {
  return filteredCheckins.value.filter(c => c.type === 'bath').length
})

const dewormCount = computed(() => {
  return filteredCheckins.value.filter(c => c.type === 'deworm').length
})

// 页面可见性变化时刷新数据
let visibilityChangeListener = null

onMounted(() => {
  loadPets()
  loadCheckins()
  
  // 监听页面可见性变化
  visibilityChangeListener = () => {
    if (document.visibilityState === 'visible') {
      // 页面重新可见时刷新数据
      loadCheckins()
    }
  }
  
  document.addEventListener('visibilitychange', visibilityChangeListener)
})

onUnmounted(() => {
  if (visibilityChangeListener) {
    document.removeEventListener('visibilitychange', visibilityChangeListener)
  }
})

function loadPets() {
  try {
    pets.value = getPets()
  } catch (error) {
    console.error('加载宠物列表失败:', error)
    showError('加载宠物列表失败')
    pets.value = []
  }
}

function loadCheckins() {
  isLoading.value = true
  
  try {
    filteredCheckins.value = getCheckinsByFilter({
      petId: filter.petId,
      type: filter.type,
      startDate: filter.startDate,
      endDate: filter.endDate
    })
  } catch (error) {
    console.error('加载打卡记录失败:', error)
    showError('加载打卡记录失败')
    filteredCheckins.value = []
  } finally {
    isLoading.value = false
  }
}

function applyFilter() {
  // 验证日期范围
  if (filter.startDate && filter.endDate) {
    try {
      const start = new Date(filter.startDate + 'T00:00:00')
      const end = new Date(filter.endDate + 'T00:00:00')
      
      // 检查日期是否有效
      if (isNaN(start.getTime())) {
        showWarning('开始日期无效')
        return
      }
      if (isNaN(end.getTime())) {
        showWarning('结束日期无效')
        return
      }
      
      if (start > end) {
        showWarning('开始日期不能晚于结束日期')
        return
      }
    } catch (error) {
      console.error('日期验证失败:', error)
      showWarning('日期格式错误')
      return
    }
  }
  
  loadCheckins()
  currentQuickFilter.value = ''
}

function resetFilter() {
  filter.petId = ''
  filter.type = ''
  filter.startDate = ''
  filter.endDate = ''
  currentQuickFilter.value = ''
  loadCheckins()
}

function isQuickFilterActive(value) {
  return currentQuickFilter.value === value
}

function applyQuickFilter(value) {
  const now = new Date()
  currentQuickFilter.value = value
  
  // 重置其他筛选条件
  filter.petId = ''
  filter.type = ''
  
  switch (value) {
    case 'today':
      filter.startDate = today
      filter.endDate = today
      break
    case 'week':
      // 获取本周一的日期
      const weekStart = new Date(now)
      const dayOfWeek = weekStart.getDay()
      const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
      weekStart.setDate(now.getDate() + diffToMonday)
      filter.startDate = weekStart.toISOString().split('T')[0]
      filter.endDate = today
      break
    case 'month':
      // 获取本月第一天
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      filter.startDate = monthStart.toISOString().split('T')[0]
      filter.endDate = today
      break
    case 'all':
    default:
      filter.startDate = ''
      filter.endDate = ''
      break
  }
  
  loadCheckins()
}

function confirmDeleteCheckin(checkin) {
  if (!checkin || !checkin.id) {
    showError('无效的打卡记录')
    return
  }
  
  const petName = getPetName(checkin.petId)
  const typeName = getCheckinTypeName(checkin.type)
  const dateTime = formatDateTime(checkin.date, checkin.time)
  
  if (confirm(`⚠️ 确定要删除这条打卡记录吗？\n\n🐾 宠物: ${petName}\n📋 类型: ${typeName}\n📅 时间: ${dateTime}\n\n此操作无法撤销！`)) {
    isDeleting.value = checkin.id
    
    try {
      const success = deleteCheckin(checkin.id)
      if (success) {
        showSuccess('打卡记录已删除')
        loadCheckins()
      }
    } catch (error) {
      console.error('删除打卡记录失败:', error)
      showError('删除失败，请重试')
    } finally {
      isDeleting.value = null
    }
  }
}

function goToCheckin() {
  router.push('/checkin')
}

// 使用缓存的 Map 来查找宠物名称，优化性能
function getPetName(petId) {
  if (!petId) return '未知宠物'
  return petNameCache.value.get(petId) || '未知宠物'
}

function getCheckinTypeName(type) {
  const typeMap = {
    feed: '喂食',
    bath: '洗澡',
    deworm: '驱虫'
  }
  return typeMap[type] || type
}

function getCheckinTypeIcon(type) {
  const iconMap = {
    feed: '🍖',
    bath: '🛁',
    deworm: '💊'
  }
  return iconMap[type] || '📝'
}

function formatDateTime(date, time) {
  if (!date) return ''
  
  try {
    const dateObj = new Date(date + 'T00:00:00')
    
    // 检查日期是否有效
    if (isNaN(dateObj.getTime())) {
      return '无效日期'
    }
    
    const formattedDate = dateObj.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short'
    })
    
    if (time) {
      return `${formattedDate} ${time}`
    }
    
    return formattedDate
  } catch (error) {
    console.error('格式化日期失败:', error)
    return date + (time ? ' ' + time : '')
  }
}
</script>

<style scoped>
.history-view {
  max-width: 800px;
  margin: 0 auto;
}

.history-view h2 {
  margin-bottom: 20px;
  font-size: 24px;
  color: #333;
}

/* 筛选区域 */
.filter-section {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 24px;
  margin-bottom: 24px;
}

.filter-section h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 16px;
}

.filter-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #555;
}

.form-control {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s;
  box-sizing: border-box;
}

.form-control:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-control:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.filter-actions {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.filter-actions .btn {
  min-width: 80px;
}

/* 快速筛选 */
.quick-filters {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.quick-filter-label {
  font-size: 14px;
  color: #666;
  margin-right: 5px;
}

.btn-sm {
  padding: 6px 14px;
  font-size: 13px;
  border-radius: 6px;
}

.btn-sm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 统计信息 */
.stats-summary {
  background-color: white;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.stats-summary p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.stats-summary strong {
  color: #4caf50;
  font-size: 18px;
  font-weight: bold;
}

.type-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.type-stat {
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.type-stat.feed {
  background-color: #fff8e1;
  color: #e65100;
}

.type-stat.bath {
  background-color: #e3f2fd;
  color: #1565c0;
}

.type-stat.deworm {
  background-color: #f3e5f5;
  color: #7b1fa2;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.loading-icon {
  font-size: 48px;
  margin-bottom: 12px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.loading-state p {
  font-size: 14px;
  margin: 0;
}

/* 历史记录列表 */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-item {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #4caf50;
  transition: all 0.2s ease;
}

.history-item:hover {
  transform: translateX(4px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.12);
}

.history-item.feed {
  border-left-color: #ff9800;
}

.history-item.bath {
  border-left-color: #2196f3;
}

.history-item.deworm {
  border-left-color: #9c27b0;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.history-pet {
  font-weight: bold;
  font-size: 18px;
  color: #333;
}

.history-type {
  font-size: 13px;
  padding: 6px 14px;
  border-radius: 20px;
  color: white;
  display: flex;
  align-items: center;
  gap: 4px;
}

.history-type.feed {
  background-color: #ff9800;
}

.history-type.bath {
  background-color: #2196f3;
}

.history-type.deworm {
  background-color: #9c27b0;
}

.history-date {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.history-note {
  font-size: 14px;
  color: #666;
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid #eee;
  line-height: 1.5;
}

.history-actions {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-state h3 {
  font-size: 18px;
  color: #666;
  margin-bottom: 8px;
  font-weight: normal;
}

.empty-state p {
  font-size: 14px;
  color: #999;
}

.empty-state a {
  color: #4caf50;
  cursor: pointer;
  text-decoration: underline;
  font-weight: 500;
}

.empty-state a:hover {
  color: #45a049;
}

/* 响应式设计 */
@media (max-width: 600px) {
  .filter-section {
    padding: 16px;
  }
  
  .filter-form {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .filter-actions {
    flex-direction: column;
  }
  
  .filter-actions .btn {
    width: 100%;
  }
  
  .quick-filters {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .stats-summary {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .type-stats {
    flex-wrap: wrap;
  }
  
  .history-item {
    padding: 16px;
  }
  
  .history-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
