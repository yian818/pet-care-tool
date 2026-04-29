<template>
  <div class="home-view">
    <h2>欢迎使用宠物日常护理打卡工具</h2>
    
    <!-- 统计卡片 -->
    <div class="stats">
      <div class="stat-card total-pets">
        <h3>宠物总数</h3>
        <div class="stat-value">{{ stats.totalPets }}</div>
      </div>
      <div class="stat-card total-checkins">
        <h3>打卡总数</h3>
        <div class="stat-value">{{ stats.totalCheckins }}</div>
      </div>
      <div class="stat-card today-checkins">
        <h3>今日打卡</h3>
        <div class="stat-value">{{ stats.todayCheckins }}</div>
      </div>
      <div class="stat-card feed-checkins">
        <h3>喂食打卡</h3>
        <div class="stat-value">{{ stats.feedCheckins }}</div>
      </div>
      <div class="stat-card bath-checkins">
        <h3>洗澡打卡</h3>
        <div class="stat-value">{{ stats.bathCheckins }}</div>
      </div>
      <div class="stat-card deworm-checkins">
        <h3>驱虫打卡</h3>
        <div class="stat-value">{{ stats.dewormCheckins }}</div>
      </div>
    </div>
    
    <!-- 快速操作 -->
    <div class="card">
      <h3>快速操作</h3>
      <div class="quick-actions">
        <RouterLink to="/checkin" class="btn btn-primary">开始打卡</RouterLink>
        <RouterLink to="/pets" class="btn btn-secondary">管理宠物</RouterLink>
        <RouterLink to="/history" class="btn btn-secondary">查看历史</RouterLink>
      </div>
    </div>
    
    <!-- 今日打卡记录 -->
    <div class="card">
      <h3>今日打卡记录</h3>
      <div v-if="todayCheckins.length > 0" class="checkin-list">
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
        <h3>今日暂无打卡记录</h3>
        <p>快去<a @click="$router.push('/checkin')">打卡</a>吧！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { getStats, getTodayCheckins, getPets } from '../utils/storage'

const stats = ref({
  totalPets: 0,
  totalCheckins: 0,
  todayCheckins: 0,
  feedCheckins: 0,
  bathCheckins: 0,
  dewormCheckins: 0
})

const todayCheckins = ref([])
const pets = ref([])

onMounted(() => {
  loadData()
})

function loadData() {
  stats.value = getStats()
  todayCheckins.value = getTodayCheckins()
  pets.value = getPets()
}

function getPetName(petId) {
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

function formatTime(dateString) {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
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

.quick-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.quick-actions .btn {
  min-width: 120px;
}

.empty-state a {
  color: #4caf50;
  cursor: pointer;
  text-decoration: underline;
}

.empty-state a:hover {
  color: #45a049;
}
</style>
