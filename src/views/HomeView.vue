<template>
  <div class="home-view">
    <h2>🐾 欢迎使用宠物日常护理打卡工具</h2>
    
    <!-- 统计卡片 -->
    <div class="stats">
      <div class="stat-card total-pets">
        <div class="stat-icon">🐾</div>
        <h3>宠物总数</h3>
        <div class="stat-value">{{ stats.totalPets }}</div>
      </div>
      <div class="stat-card total-checkins">
        <div class="stat-icon">📝</div>
        <h3>打卡总数</h3>
        <div class="stat-value">{{ stats.totalCheckins }}</div>
      </div>
      <div class="stat-card today-checkins">
        <div class="stat-icon">📅</div>
        <h3>今日打卡</h3>
        <div class="stat-value">{{ stats.todayCheckins }}</div>
      </div>
      <div class="stat-card feed-checkins">
        <div class="stat-icon">🍖</div>
        <h3>喂食打卡</h3>
        <div class="stat-value">{{ stats.feedCheckins }}</div>
      </div>
      <div class="stat-card bath-checkins">
        <div class="stat-icon">🛁</div>
        <h3>洗澡打卡</h3>
        <div class="stat-value">{{ stats.bathCheckins }}</div>
      </div>
      <div class="stat-card deworm-checkins">
        <div class="stat-icon">💊</div>
        <h3>驱虫打卡</h3>
        <div class="stat-value">{{ stats.dewormCheckins }}</div>
      </div>
    </div>
    
    <!-- 快速操作 -->
    <div class="card">
      <h3>快速操作</h3>
      <div class="quick-actions">
        <RouterLink to="/checkin" class="btn btn-primary">
          <span class="btn-icon">📋</span>
          开始打卡
        </RouterLink>
        <RouterLink to="/pets" class="btn btn-secondary">
          <span class="btn-icon">🐕</span>
          管理宠物
        </RouterLink>
        <RouterLink to="/history" class="btn btn-secondary">
          <span class="btn-icon">📊</span>
          查看历史
        </RouterLink>
      </div>
    </div>
    
    <!-- 今日打卡记录 -->
    <div class="card">
      <div class="card-header">
        <h3>今日打卡记录</h3>
        <button v-if="todayCheckins.length > 0" class="btn btn-sm btn-secondary" @click="refreshData">
          刷新
        </button>
      </div>
      
      <div v-if="isLoading" class="loading-state">
        <p>加载中...</p>
      </div>
      
      <div v-else-if="todayCheckins.length > 0" class="checkin-list">
        <div 
          v-for="checkin in todayCheckins" 
          :key="checkin.id" 
          class="history-item"
          :class="checkin.type"
        >
          <div class="history-header">
            <span class="history-pet">{{ getPetName(checkin.petId) }}</span>
            <span class="history-type" :class="checkin.type">{{ getCheckinTypeName(checkin.type) }}</span>
          </div>
          <div class="history-date">{{ formatTime(checkin.createdAt) }}</div>
          <div v-if="checkin.note" class="history-note">{{ checkin.note }}</div>
        </div>
      </div>
      <div v-else class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>今日暂无打卡记录</h3>
        <p>快去<a @click="goToCheckin">打卡</a>吧！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, shallowRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { getStats, getTodayCheckins, getPets } from '../utils/storage'
import { showError } from '../utils/message'

const router = useRouter()

const isLoading = ref(false)
const stats = shallowRef({
  totalPets: 0,
  totalCheckins: 0,
  todayCheckins: 0,
  feedCheckins: 0,
  bathCheckins: 0,
  dewormCheckins: 0
})

const todayCheckins = ref([])
const pets = ref([])

// 使用 Map 缓存宠物名称查找，优化性能
const petNameCache = computed(() => {
  const cache = new Map()
  pets.value.forEach(pet => {
    cache.set(pet.id, pet.name)
  })
  return cache
})

// 页面可见性变化时刷新数据
let visibilityChangeListener = null

onMounted(() => {
  loadData()
  
  // 监听页面可见性变化
  visibilityChangeListener = () => {
    if (document.visibilityState === 'visible') {
      // 页面重新可见时刷新数据
      loadData()
    }
  }
  
  document.addEventListener('visibilitychange', visibilityChangeListener)
})

onUnmounted(() => {
  if (visibilityChangeListener) {
    document.removeEventListener('visibilitychange', visibilityChangeListener)
  }
})

function loadData() {
  isLoading.value = true
  
  try {
    // 使用 try-catch 包裹每个数据获取操作，确保一个失败不影响其他
    let newStats = {
      totalPets: 0,
      totalCheckins: 0,
      todayCheckins: 0,
      feedCheckins: 0,
      bathCheckins: 0,
      dewormCheckins: 0
    }
    let newTodayCheckins = []
    let newPets = []
    
    try {
      newStats = getStats()
    } catch (error) {
      console.error('获取统计数据失败:', error)
      showError('获取统计数据失败')
    }
    
    try {
      newTodayCheckins = getTodayCheckins()
    } catch (error) {
      console.error('获取今日打卡记录失败:', error)
      showError('获取今日打卡记录失败')
    }
    
    try {
      newPets = getPets()
    } catch (error) {
      console.error('获取宠物列表失败:', error)
      showError('获取宠物列表失败')
    }
    
    // 批量更新数据，减少响应式更新次数
    stats.value = newStats
    todayCheckins.value = newTodayCheckins
    pets.value = newPets
  } catch (error) {
    console.error('加载数据失败:', error)
    showError('加载数据失败')
  } finally {
    isLoading.value = false
  }
}

function refreshData() {
  loadData()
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

function formatTime(dateString) {
  if (!dateString) return ''
  
  try {
    const date = new Date(dateString)
    
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return '无效日期'
    }
    
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    console.error('格式化日期失败:', error)
    return dateString
  }
}
</script>

<style scoped>
.home-view {
  max-width: 800px;
  margin: 0 auto;
}

.home-view h2 {
  margin-bottom: 20px;
  font-size: 24px;
  color: #333;
}

/* 统计卡片 */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.stat-card h3 {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
  font-weight: normal;
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  color: #4caf50;
}

.stat-card.total-pets .stat-value {
  color: #2196f3;
}

.stat-card.total-checkins .stat-value {
  color: #ff9800;
}

.stat-card.today-checkins .stat-value {
  color: #e91e63;
}

.stat-card.feed-checkins .stat-value {
  color: #ff9800;
}

.stat-card.bath-checkins .stat-value {
  color: #2196f3;
}

.stat-card.deworm-checkins .stat-value {
  color: #9c27b0;
}

/* 卡片样式 */
.card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 24px;
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card h3 {
  font-size: 18px;
  color: #333;
  margin: 0;
}

/* 快速操作 */
.quick-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.quick-actions .btn {
  min-width: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-icon {
  font-size: 16px;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 40px;
  color: #999;
}

/* 打卡列表 */
.checkin-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  background-color: #fafafa;
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid #4caf50;
  transition: all 0.2s ease;
}

.history-item:hover {
  background-color: #f5f5f5;
  transform: translateX(4px);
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
  margin-bottom: 8px;
}

.history-pet {
  font-weight: bold;
  font-size: 16px;
  color: #333;
}

.history-type {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 12px;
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
  font-size: 13px;
  color: #666;
}

.history-note {
  font-size: 13px;
  color: #666;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #e0e0e0;
  line-height: 1.5;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 40px 20px;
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

/* 按钮样式 */
.btn-sm {
  padding: 6px 12px;
  font-size: 13px;
  border-radius: 6px;
}

/* 响应式设计 */
@media (max-width: 600px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .stat-icon {
    font-size: 28px;
  }
  
  .stat-value {
    font-size: 28px;
  }
  
  .quick-actions {
    flex-direction: column;
  }
  
  .quick-actions .btn {
    width: 100%;
  }
  
  .card {
    padding: 16px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
