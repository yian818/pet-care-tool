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
          />
        </div>
        <div class="form-group">
          <label for="filter-end-date">结束日期</label>
          <input 
            id="filter-end-date" 
            v-model="filter.endDate" 
            type="date" 
            class="form-control"
          />
        </div>
        <div class="filter-actions">
          <button type="submit" class="btn btn-primary">查询</button>
          <button type="button" class="btn btn-secondary" @click="resetFilter">重置</button>
        </div>
      </form>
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
      <p>请先<a @click="$router.push('/checkin')">打卡</a>或调整筛选条件。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { 
  getPets, 
  getCheckinsByFilter, 
  deleteCheckin 
} from '../utils/storage'

const pets = ref([])
const filteredCheckins = ref([])

const filter = reactive({
  petId: '',
  type: '',
  startDate: '',
  endDate: ''
})

onMounted(() => {
  pets.value = getPets()
  loadCheckins()
})

function loadCheckins() {
  filteredCheckins.value = getCheckinsByFilter({
    petId: filter.petId,
    type: filter.type,
    startDate: filter.startDate,
    endDate: filter.endDate
  })
}

function applyFilter() {
  loadCheckins()
}

function resetFilter() {
  filter.petId = ''
  filter.type = ''
  filter.startDate = ''
  filter.endDate = ''
  loadCheckins()
}

function confirmDeleteCheckin(checkin) {
  if (confirm(`确定要删除这条打卡记录吗？`)) {
    deleteCheckin(checkin.id)
    loadCheckins()
  }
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

function formatDateTime(date, time) {
  if (!date) return ''
  
  const dateObj = new Date(date)
  const formattedDate = dateObj.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
  
  if (time) {
    return `${formattedDate} ${time}`
  }
  
  return formattedDate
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
}

.history-actions {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 14px;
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
