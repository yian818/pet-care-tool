<template>
  <div class="history-view">
    <h2>历史记录</h2>
    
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
          <button type="submit" class="btn btn-primary">查询</button>
          <button type="button" class="btn btn-secondary" @click="resetFilter">重置</button>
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
        >
          {{ quickFilter.label }}
        </button>
      </div>
    </div>
    
    <!-- 记录统计 -->
    <div v-if="filteredCheckins.length > 0" class="stats-summary">
      <p>共找到 <strong>{{ filteredCheckins.length }}</strong> 条记录</p>
      <div class="type-stats">
        <span v-if="feedCount > 0" class="type-stat feed">
          喂食: {{ feedCount }}
        </span>
        <span v-if="bathCount > 0" class="type-stat bath">
          洗澡: {{ bathCount }}
        </span>
        <span v-if="dewormCount > 0" class="type-stat deworm">
          驱虫: {{ dewormCount }}
        </span>
      </div>
    </div>
    
    <!-- 历史记录列表 -->
    <div v-if="filteredCheckins.length > 0" class="history-list">
      <div 
        v-for="checkin in filteredCheckins" 
        :key="checkin.id" 
        class="history-item"
        :class="checkin.type"
      >
        <div class="history-header">
          <span class="history-pet">{{ getPetName(checkin.petId) }}</span>
          <span class="history-type" :class="checkin.type">{{ getCheckinTypeName(checkin.type) }}</span>
        </div>
        <div class="history-date">{{ formatDateTime(checkin.date, checkin.time) }}</div>
        <div v-if="checkin.note" class="history-note">{{ checkin.note }}</div>
        <div class="history-actions">
          <button class="btn btn-danger btn-sm" @click="confirmDeleteCheckin(checkin)">删除</button>
        </div>
      </div>
    </div>
    <div v-else class="empty-state">
      <h3>暂无打卡记录</h3>
      <p>请先<a @click="goToCheckin">打卡</a>或调整筛选条件。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  getPets, 
  getCheckinsByFilter, 
  deleteCheckin 
} from '../utils/storage'
import { showSuccess, showError, showWarning } from '../utils/message'

const router = useRouter()

const pets = ref([])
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

// 计算各类打卡数量
const feedCount = computed(() => {
  return filteredCheckins.value.filter(c => c.type === 'feed').length
})

const bathCount = computed(() => {
  return filteredCheckins.value.filter(c => c.type === 'bath').length
})

const dewormCount = computed(() => {
  return filteredCheckins.value.filter(c => c.type === 'deworm').length
})

onMounted(() => {
  pets.value = getPets()
  loadCheckins()
})

function loadCheckins() {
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
  }
}

function applyFilter() {
  // 验证日期范围
  if (filter.startDate && filter.endDate) {
    const start = new Date(filter.startDate)
    const end = new Date(filter.endDate)
    
    if (start > end) {
      showWarning('开始日期不能晚于结束日期')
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
  
  if (confirm(`确定要删除这条打卡记录吗？\n\n宠物: ${petName}\n类型: ${typeName}\n时间: ${dateTime}`)) {
    const success = deleteCheckin(checkin.id)
    if (success) {
      showSuccess('打卡记录已删除')
      loadCheckins()
    }
  }
}

function goToCheckin() {
  router.push('/checkin')
}

function getPetName(petId) {
  if (!petId) return '未知宠物'
  const pet = pets.value.find(p => p.id === petId)
  return pet ? pet.name : '未知宠物'
}

function getCheckinTypeName(type) {
  const typeMap = {
    feed: '喂食',
    bath: '洗澡',
    deworm: '驱虫'
  }
  return typeMap[type] || type
}

function formatDateTime(date, time) {
  if (!date) return ''
  
  try {
    const dateObj = new Date(date + 'T00:00:00')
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

.form-control {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.1);
}

.quick-filters {
  margin-top: 15px;
  padding-top: 15px;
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
  padding: 6px 12px;
  font-size: 14px;
  border-radius: 6px;
}

.stats-summary {
  background-color: white;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.stats-summary p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.stats-summary strong {
  color: #4caf50;
  font-size: 16px;
}

.type-stats {
  display: flex;
  gap: 15px;
}

.type-stat {
  font-size: 13px;
  padding: 4px 10px;
  border-radius: 4px;
}

.type-stat.feed {
  background-color: #fff3e0;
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

.history-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.history-item {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #4caf50;
  transition: transform 0.2s, box-shadow 0.2s;
}

.history-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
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
}

.history-type {
  font-size: 14px;
  padding: 4px 12px;
  border-radius: 20px;
  color: white;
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
  margin-bottom: 5px;
}

.history-note {
  font-size: 14px;
  color: #666;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #eee;
  line-height: 1.5;
}

.history-actions {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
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

@media (max-width: 600px) {
  .stats-summary {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .type-stats {
    flex-wrap: wrap;
  }
  
  .quick-filters {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
