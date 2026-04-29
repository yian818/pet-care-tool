<template>
  <div class="checkin-view">
    <h2>日常打卡</h2>
    
    <!-- 检查是否有宠物 -->
    <div v-if="pets.length === 0" class="empty-state">
      <h3>暂无宠物</h3>
      <p>请先<a @click="$router.push('/pets')">添加宠物</a>后再进行打卡。</p>
    </div>
    
    <div v-else>
      <!-- 选择宠物 -->
      <div class="card">
        <h3>选择宠物</h3>
        <div class="form-group">
          <select v-model="selectedPetId" class="form-control">
            <option value="">请选择宠物</option>
            <option v-for="pet in pets" :key="pet.id" :value="pet.id">
              {{ pet.name }} ({{ getTypeName(pet.type) }})
            </option>
          </select>
        </div>
        
        <!-- 显示宠物最近打卡记录 -->
        <div v-if="selectedPetId" class="last-checkins">
          <h4>最近打卡记录</h4>
          <div class="checkin-types">
            <div class="checkin-type feed">
              <h3>🍖 喂食</h3>
              <p v-if="lastFeedCheckin">
                上次: {{ formatDate(lastFeedCheckin.date) }}
              </p>
              <p v-else class="checkin-time">暂无记录</p>
            </div>
            <div class="checkin-type bath">
              <h3>🛁 洗澡</h3>
              <p v-if="lastBathCheckin">
                上次: {{ formatDate(lastBathCheckin.date) }}
              </p>
              <p v-else class="checkin-time">暂无记录</p>
            </div>
            <div class="checkin-type deworm">
              <h3>💊 驱虫</h3>
              <p v-if="lastDewormCheckin">
                上次: {{ formatDate(lastDewormCheckin.date) }}
              </p>
              <p v-else class="checkin-time">暂无记录</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 打卡类型选择 -->
      <div class="card" v-if="selectedPetId">
        <h3>选择打卡类型</h3>
        <div class="checkin-types">
          <div 
            class="checkin-type feed" 
            @click="openCheckinModal('feed')"
          >
            <h3>🍖 喂食</h3>
            <p>记录宠物的喂食情况</p>
            <button class="btn btn-primary">打卡</button>
          </div>
          <div 
            class="checkin-type bath" 
            @click="openCheckinModal('bath')"
          >
            <h3>🛁 洗澡</h3>
            <p>记录宠物的洗澡情况</p>
            <button class="btn btn-secondary">打卡</button>
          </div>
          <div 
            class="checkin-type deworm" 
            @click="openCheckinModal('deworm')"
          >
            <h3>💊 驱虫</h3>
            <p>记录宠物的驱虫情况</p>
            <button class="btn btn-secondary">打卡</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 打卡模态框 -->
    <div v-if="showCheckinModal" class="modal-overlay" @click.self="closeCheckinModal">
      <div class="modal">
        <div class="modal-header">
          <h2>{{ getCheckinTypeName(checkinForm.type) }}打卡</h2>
          <button class="modal-close" @click="closeCheckinModal">&times;</button>
        </div>
        <form @submit.prevent="submitCheckin">
          <div class="form-group">
            <label for="checkin-date">日期</label>
            <input 
              id="checkin-date" 
              v-model="checkinForm.date" 
              type="date" 
              required
            />
          </div>
          <div class="form-group">
            <label for="checkin-time">时间</label>
            <input 
              id="checkin-time" 
              v-model="checkinForm.time" 
              type="time" 
              required
            />
          </div>
          <div class="form-group">
            <label for="checkin-note">备注</label>
            <textarea 
              id="checkin-note" 
              v-model="checkinForm.note" 
              rows="3" 
              placeholder="请输入备注信息（可选）"
            ></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeCheckinModal">取消</button>
            <button type="submit" class="btn btn-primary">确认打卡</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { 
  getPets, 
  addCheckin, 
  getPetLastCheckin 
} from '../utils/storage'

const pets = ref([])
const selectedPetId = ref('')
const showCheckinModal = ref(false)

const checkinForm = reactive({
  type: '',
  date: '',
  time: '',
  note: ''
})

onMounted(() => {
  pets.value = getPets()
})

// 计算最近打卡记录
const lastFeedCheckin = computed(() => {
  if (!selectedPetId.value) return null
  return getPetLastCheckin(selectedPetId.value, 'feed')
})

const lastBathCheckin = computed(() => {
  if (!selectedPetId.value) return null
  return getPetLastCheckin(selectedPetId.value, 'bath')
})

const lastDewormCheckin = computed(() => {
  if (!selectedPetId.value) return null
  return getPetLastCheckin(selectedPetId.value, 'deworm')
})

function openCheckinModal(type) {
  const now = new Date()
  checkinForm.type = type
  checkinForm.date = now.toISOString().split('T')[0]
  checkinForm.time = now.toTimeString().slice(0, 5)
  checkinForm.note = ''
  showCheckinModal.value = true
}

function closeCheckinModal() {
  showCheckinModal.value = false
  checkinForm.type = ''
  checkinForm.date = ''
  checkinForm.time = ''
  checkinForm.note = ''
}

function submitCheckin() {
  if (!selectedPetId.value) {
    alert('请先选择宠物')
    return
  }
  
  if (!checkinForm.date || !checkinForm.time) {
    alert('请填写日期和时间')
    return
  }
  
  const checkinData = {
    petId: selectedPetId.value,
    type: checkinForm.type,
    date: checkinForm.date,
    time: checkinForm.time,
    note: checkinForm.note
  }
  
  addCheckin(checkinData)
  closeCheckinModal()
  alert('打卡成功！')
}

function getTypeName(type) {
  const typeMap = {
    dog: '狗',
    cat: '猫',
    bird: '鸟',
    fish: '鱼',
    hamster: '仓鼠',
    other: '其他'
  }
  return typeMap[type] || type
}

function getCheckinTypeName(type) {
  const typeMap = {
    feed: '喂食',
    bath: '洗澡',
    deworm: '驱虫'
  }
  return typeMap[type] || type
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}
</script>

<style scoped>
.checkin-view {
  max-width: 800px;
  margin: 0 auto;
}

.checkin-view h2 {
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

.last-checkins {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.last-checkins h4 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #555;
}

.empty-state a {
  color: #4caf50;
  cursor: pointer;
  text-decoration: underline;
}

.empty-state a:hover {
  color: #45a049;
}

.checkin-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.checkin-type {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
}

.checkin-type:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
}

.checkin-type.feed {
  border-top: 4px solid #ff9800;
}

.checkin-type.bath {
  border-top: 4px solid #2196f3;
}

.checkin-type.deworm {
  border-top: 4px solid #9c27b0;
}

.checkin-type h3 {
  margin-bottom: 10px;
  font-size: 20px;
}

.checkin-type p {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
}

.checkin-type .checkin-time {
  font-size: 12px;
  color: #999;
}

.checkin-type .btn {
  padding: 8px 20px;
  font-size: 14px;
}
</style>
