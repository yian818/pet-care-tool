<template>
  <div class="checkin-view">
    <h2>日常打卡</h2>
    
    <!-- 检查是否有宠物 -->
    <div v-if="pets.length === 0" class="empty-state">
      <h3>暂无宠物</h3>
      <p>请先<a @click="goToPets">添加宠物</a>后再进行打卡。</p>
    </div>
    
    <div v-else>
      <!-- 选择宠物 -->
      <div class="card">
        <h3>选择宠物</h3>
        <div class="form-group">
          <select v-model="selectedPetId" class="form-control" @change="onPetChange">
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
            <div class="checkin-type-card feed">
              <div class="checkin-icon">🍖</div>
              <div class="checkin-info">
                <h5>喂食</h5>
                <p v-if="lastFeedCheckin" class="last-time">
                  上次: {{ formatDate(lastFeedCheckin.date) }}
                  <span v-if="lastFeedCheckin.time">{{ lastFeedCheckin.time }}</span>
                </p>
                <p v-else class="no-record">暂无记录</p>
              </div>
            </div>
            <div class="checkin-type-card bath">
              <div class="checkin-icon">🛁</div>
              <div class="checkin-info">
                <h5>洗澡</h5>
                <p v-if="lastBathCheckin" class="last-time">
                  上次: {{ formatDate(lastBathCheckin.date) }}
                  <span v-if="lastBathCheckin.time">{{ lastBathCheckin.time }}</span>
                </p>
                <p v-else class="no-record">暂无记录</p>
              </div>
            </div>
            <div class="checkin-type-card deworm">
              <div class="checkin-icon">💊</div>
              <div class="checkin-info">
                <h5>驱虫</h5>
                <p v-if="lastDewormCheckin" class="last-time">
                  上次: {{ formatDate(lastDewormCheckin.date) }}
                  <span v-if="lastDewormCheckin.time">{{ lastDewormCheckin.time }}</span>
                </p>
                <p v-else class="no-record">暂无记录</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 打卡类型选择 -->
      <div class="card" v-if="selectedPetId">
        <h3>选择打卡类型</h3>
        <p class="card-subtitle">当前宠物: <strong>{{ currentPetName }}</strong></p>
        <div class="checkin-types">
          <div 
            class="checkin-type feed" 
            @click="openCheckinModal('feed')"
          >
            <div class="checkin-type-icon">🍖</div>
            <h3>喂食</h3>
            <p>记录宠物的喂食情况</p>
            <button class="btn btn-primary">立即打卡</button>
          </div>
          <div 
            class="checkin-type bath" 
            @click="openCheckinModal('bath')"
          >
            <div class="checkin-type-icon">🛁</div>
            <h3>洗澡</h3>
            <p>记录宠物的洗澡情况</p>
            <button class="btn btn-secondary">立即打卡</button>
          </div>
          <div 
            class="checkin-type deworm" 
            @click="openCheckinModal('deworm')"
          >
            <div class="checkin-type-icon">💊</div>
            <h3>驱虫</h3>
            <p>记录宠物的驱虫情况</p>
            <button class="btn btn-secondary">立即打卡</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 打卡模态框 -->
    <div v-if="showCheckinModal" class="modal-overlay" @click.self="closeCheckinModal">
      <div class="modal">
        <div class="modal-header">
          <h2>
            <span class="modal-icon">{{ getCheckinTypeIcon(checkinForm.type) }}</span>
            {{ getCheckinTypeName(checkinForm.type) }}打卡
          </h2>
          <button class="modal-close" @click="closeCheckinModal">&times;</button>
        </div>
        
        <div class="modal-pet-info">
          <p>宠物: <strong>{{ currentPetName }}</strong></p>
        </div>
        
        <form @submit.prevent="submitCheckin" class="checkin-form">
          <div class="form-row">
            <div class="form-group">
              <label for="checkin-date">日期</label>
              <input 
                id="checkin-date" 
                v-model="checkinForm.date" 
                type="date" 
                required
                :max="today"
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
          </div>
          
          <div class="form-group">
            <label for="checkin-note">备注 <span class="optional">(可选)</span></label>
            <textarea 
              id="checkin-note" 
              v-model="checkinForm.note" 
              rows="3" 
              placeholder="请输入备注信息，例如：喂食量、使用的驱虫药品牌等..."
              maxlength="200"
            ></textarea>
            <div class="char-count">{{ checkinForm.note.length }}/200</div>
          </div>
          
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeCheckinModal">取消</button>
            <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
              <span v-if="isSubmitting">提交中...</span>
              <span v-else>确认打卡</span>
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- 重复打卡确认模态框 -->
    <div v-if="showConfirmModal" class="modal-overlay" @click.self="closeConfirmModal">
      <div class="modal confirm-modal">
        <div class="modal-header confirm-header">
          <h2>
            <span class="confirm-icon">⚠️</span>
            发现重复打卡
          </h2>
        </div>
        
        <div class="confirm-content">
          <div class="confirm-info">
            <p class="confirm-pet">宠物: <strong>{{ currentPetName }}</strong></p>
            <p class="confirm-type">类型: <strong>{{ getCheckinTypeNameLocal(pendingCheckin.type) }}</strong></p>
            <p class="confirm-date">日期: <strong>{{ formatDateLocal(pendingCheckin.date) }}</strong></p>
          </div>
          
          <div class="confirm-warning">
            <p>您今天已经为这只宠物进行过相同类型的打卡了！</p>
            <p v-if="hasDuplicate && duplicateCheckins.length > 0" class="duplicate-info">
              已存在的打卡记录:
            </p>
            <div v-if="hasDuplicate && duplicateCheckins.length > 0" class="duplicate-list">
              <div v-for="(checkin, index) in duplicateCheckins" :key="checkin.id" class="duplicate-item">
                <span class="duplicate-time">{{ checkin.time }}</span>
                <span v-if="checkin.note" class="duplicate-note">{{ checkin.note }}</span>
              </div>
            </div>
          </div>
          
          <div class="confirm-question">
            <p>您确定要继续打卡吗？这将创建新的记录。</p>
          </div>
        </div>
        
        <div class="modal-actions confirm-actions">
          <button type="button" class="btn btn-secondary" @click="closeConfirmModal">
            取消打卡
          </button>
          <button type="button" class="btn btn-secondary" @click="editCheckinTime">
            修改时间
          </button>
          <button type="button" class="btn btn-primary" @click="proceedWithCheckin">
            继续打卡
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { 
  getPets, 
  addCheckin, 
  getPetLastCheckin,
  hasDuplicateCheckin,
  getCheckinsByPetTypeDate
} from '../utils/storage'
import { showSuccess, showError, showWarning, showInfo } from '../utils/message'

const router = useRouter()

const pets = ref([])
const selectedPetId = ref('')
const showCheckinModal = ref(false)
const showConfirmModal = ref(false)
const isSubmitting = ref(false)
const today = new Date().toISOString().split('T')[0]

// 待确认的打卡数据
const pendingCheckin = reactive({
  type: '',
  date: '',
  time: '',
  note: ''
})

const checkinForm = reactive({
  type: '',
  date: '',
  time: '',
  note: ''
})

// 当前选中的宠物名称
const currentPetName = computed(() => {
  if (!selectedPetId.value) return ''
  const pet = pets.value.find(p => p.id === selectedPetId.value)
  return pet ? pet.name : ''
})

// 计算最近打卡记录 - 使用 computed 自动响应变化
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

// 获取待确认打卡的重复记录
const duplicateCheckins = computed(() => {
  if (!pendingCheckin.type || !pendingCheckin.date || !selectedPetId.value) {
    return []
  }
  return getCheckinsByPetTypeDate(
    selectedPetId.value,
    pendingCheckin.type,
    pendingCheckin.date
  )
})

// 检查是否有重复打卡
const hasDuplicate = computed(() => {
  return duplicateCheckins.value.length > 0
})

// 获取打卡类型名称
function getCheckinTypeNameLocal(type) {
  const typeMap = {
    feed: '喂食',
    bath: '洗澡',
    deworm: '驱虫'
  }
  return typeMap[type] || type
}

// 格式化日期
function formatDateLocal(dateString) {
  if (!dateString) return ''
  try {
    const date = new Date(dateString + 'T00:00:00')
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short'
    })
  } catch (error) {
    return dateString
  }
}

onMounted(() => {
  loadPets()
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

function onPetChange() {
  // 宠物改变时，关闭可能打开的模态框
  if (showCheckinModal.value) {
    closeCheckinModal()
  }
  if (showConfirmModal.value) {
    closeConfirmModal()
  }
}

function goToPets() {
  router.push('/pets')
}

function openCheckinModal(type) {
  if (!selectedPetId.value) {
    showWarning('请先选择宠物')
    return
  }
  
  const now = new Date()
  const currentDate = now.toISOString().split('T')[0]
  const currentTime = now.toTimeString().slice(0, 5)
  
  // 检查是否有重复打卡
  const isDuplicate = hasDuplicateCheckin(
    selectedPetId.value,
    type,
    currentDate
  )
  
  if (isDuplicate) {
    // 有重复打卡，显示确认对话框
    pendingCheckin.type = type
    pendingCheckin.date = currentDate
    pendingCheckin.time = currentTime
    pendingCheckin.note = ''
    showConfirmModal.value = true
  } else {
    // 没有重复，直接显示打卡对话框
    checkinForm.type = type
    checkinForm.date = currentDate
    checkinForm.time = currentTime
    checkinForm.note = ''
    showCheckinModal.value = true
  }
}

function closeCheckinModal() {
  showCheckinModal.value = false
  isSubmitting.value = false
  // 重置表单
  checkinForm.type = ''
  checkinForm.date = ''
  checkinForm.time = ''
  checkinForm.note = ''
}

function closeConfirmModal() {
  showConfirmModal.value = false
  // 重置待确认数据
  pendingCheckin.type = ''
  pendingCheckin.date = ''
  pendingCheckin.time = ''
  pendingCheckin.note = ''
}

function proceedWithCheckin() {
  // 用户确认要继续打卡，直接使用待确认的数据提交
  checkinForm.type = pendingCheckin.type
  checkinForm.date = pendingCheckin.date
  checkinForm.time = pendingCheckin.time
  checkinForm.note = pendingCheckin.note
  
  closeConfirmModal()
  showCheckinModal.value = true
}

function editCheckinTime() {
  // 用户想修改打卡时间，关闭确认对话框，打开打卡对话框
  checkinForm.type = pendingCheckin.type
  checkinForm.date = pendingCheckin.date
  checkinForm.time = pendingCheckin.time
  checkinForm.note = pendingCheckin.note
  
  closeConfirmModal()
  showCheckinModal.value = true
}

async function submitCheckin() {
  // 验证宠物ID
  if (!selectedPetId.value) {
    showError('请先选择宠物')
    return
  }
  
  // 验证打卡类型
  if (!checkinForm.type) {
    showError('请选择打卡类型')
    return
  }
  
  // 验证日期
  if (!checkinForm.date) {
    showError('请选择日期')
    return
  }
  
  // 验证日期不能超过今天
  if (checkinForm.date > today) {
    showError('打卡日期不能超过今天')
    return
  }
  
  // 验证时间
  if (!checkinForm.time) {
    showError('请选择时间')
    return
  }
  
  // 验证宠物是否存在
  const pet = pets.value.find(p => p.id === selectedPetId.value)
  if (!pet) {
    showError('选择的宠物不存在，请刷新页面重试')
    return
  }
  
  // 准备提交
  isSubmitting.value = true
  
  try {
    const checkinData = {
      petId: selectedPetId.value,
      type: checkinForm.type,
      date: checkinForm.date,
      time: checkinForm.time,
      note: checkinForm.note
    }
    
    const result = addCheckin(checkinData)
    
    if (result) {
      // 打卡成功
      const typeName = getCheckinTypeName(checkinForm.type)
      showSuccess(`${pet.name} 的${typeName}打卡成功！`)
      closeCheckinModal()
      // 不需要手动刷新，因为 computed 会自动响应 localStorage 的变化
      // 但为了确保用户能看到最新数据，我们可以触发一次重新计算
      // 实际上，由于 localStorage 是响应式的，computed 会自动更新
    }
    // else 情况已经在 addCheckin 中通过 showError 提示了
  } catch (error) {
    console.error('打卡失败:', error)
    showError('打卡失败，请重试')
  } finally {
    isSubmitting.value = false
  }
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

function getCheckinTypeIcon(type) {
  const iconMap = {
    feed: '🍖',
    bath: '🛁',
    deworm: '💊'
  }
  return iconMap[type] || '📝'
}

function formatDate(dateString) {
  if (!dateString) return ''
  
  try {
    const date = new Date(dateString + 'T00:00:00')
    const todayDate = new Date()
    todayDate.setHours(0, 0, 0, 0)
    
    const inputDate = new Date(dateString + 'T00:00:00')
    
    // 检查是否是今天
    if (inputDate.getTime() === todayDate.getTime()) {
      return '今天'
    }
    
    // 检查是否是昨天
    const yesterday = new Date(todayDate)
    yesterday.setDate(yesterday.getDate() - 1)
    if (inputDate.getTime() === yesterday.getTime()) {
      return '昨天'
    }
    
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      weekday: 'short'
    })
  } catch (error) {
    console.error('格式化日期失败:', error)
    return dateString
  }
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

.card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 24px;
  margin-bottom: 24px;
}

.card h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 16px;
}

.card-subtitle {
  font-size: 14px;
  color: #666;
  margin-top: -8px;
  margin-bottom: 16px;
}

.card-subtitle strong {
  color: #4caf50;
}

.form-control {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.last-checkins {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.last-checkins h4 {
  font-size: 16px;
  color: #555;
  margin-bottom: 16px;
}

.checkin-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
}

.checkin-type-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 10px;
  gap: 12px;
}

.checkin-type-card.feed {
  background-color: #fff8e1;
  border-left: 4px solid #ff9800;
}

.checkin-type-card.bath {
  background-color: #e3f2fd;
  border-left: 4px solid #2196f3;
}

.checkin-type-card.deworm {
  background-color: #f3e5f5;
  border-left: 4px solid #9c27b0;
}

.checkin-icon {
  font-size: 28px;
}

.checkin-info h5 {
  font-size: 15px;
  color: #333;
  margin-bottom: 4px;
}

.last-time {
  font-size: 13px;
  color: #666;
  line-height: 1.4;
}

.last-time span {
  color: #888;
  margin-left: 4px;
}

.no-record {
  font-size: 13px;
  color: #999;
  font-style: italic;
}

.checkin-type {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  cursor: pointer;
  border: 2px solid transparent;
}

.checkin-type:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.checkin-type.feed {
  border-top: 4px solid #ff9800;
}

.checkin-type.feed:hover {
  border-color: #ff9800;
}

.checkin-type.bath {
  border-top: 4px solid #2196f3;
}

.checkin-type.bath:hover {
  border-color: #2196f3;
}

.checkin-type.deworm {
  border-top: 4px solid #9c27b0;
}

.checkin-type.deworm:hover {
  border-color: #9c27b0;
}

.checkin-type-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.checkin-type h3 {
  font-size: 18px;
  margin-bottom: 8px;
  color: #333;
}

.checkin-type p {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  line-height: 1.5;
}

.checkin-type .btn {
  min-width: 100px;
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

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  background-color: white;
  border-radius: 16px;
  padding: 28px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: modalSlideIn 0.3s ease;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.modal-header h2 {
  font-size: 20px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
}

.modal-icon {
  font-size: 24px;
}

.modal-close {
  background: none;
  border: none;
  font-size: 28px;
  color: #999;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #333;
}

.modal-pet-info {
  background-color: #f8f9fa;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.modal-pet-info p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.modal-pet-info strong {
  color: #4caf50;
}

.checkin-form .form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 480px) {
  .checkin-form .form-row {
    grid-template-columns: 1fr;
  }
}

.checkin-form .form-group {
  margin-bottom: 16px;
}

.checkin-form label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #555;
}

.checkin-form input,
.checkin-form textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s;
  font-family: inherit;
}

.checkin-form input:focus,
.checkin-form textarea:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.checkin-form textarea {
  resize: vertical;
  min-height: 80px;
}

.optional {
  font-weight: normal;
  color: #999;
}

.char-count {
  text-align: right;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.modal-actions .btn {
  min-width: 100px;
  padding: 12px 20px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary:disabled:hover {
  background-color: #4caf50;
}

@media (max-width: 600px) {
  .card {
    padding: 16px;
  }
  
  .checkin-types {
    grid-template-columns: 1fr;
  }
  
  .modal {
    padding: 20px;
    margin: 10px;
  }
  
  .modal-actions {
    flex-direction: column-reverse;
  }
  
  .modal-actions .btn {
    width: 100%;
  }
}

/* 确认对话框样式 */
.confirm-modal {
  max-width: 480px;
  border-left: 4px solid #ff9800;
}

.confirm-header {
  border-bottom: 1px solid #ffe0b2;
  padding-bottom: 16px;
  margin-bottom: 20px;
}

.confirm-icon {
  color: #ff9800;
  font-size: 28px;
}

.confirm-content {
  background-color: #fff8e1;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.confirm-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ffe0b2;
}

.confirm-info p {
  margin: 0;
  font-size: 14px;
  color: #5d4037;
}

.confirm-info strong {
  color: #e65100;
}

.confirm-warning {
  margin-bottom: 16px;
}

.confirm-warning p {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #bf360c;
  line-height: 1.5;
}

.duplicate-info {
  font-weight: bold;
  margin-top: 12px;
}

.duplicate-list {
  background-color: white;
  border-radius: 6px;
  padding: 12px;
  margin-top: 8px;
  border: 1px solid #ffe0b2;
}

.duplicate-item {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}

.duplicate-item:last-child {
  border-bottom: none;
}

.duplicate-time {
  font-weight: bold;
  color: #ff9800;
  min-width: 50px;
}

.duplicate-note {
  color: #666;
  font-size: 13px;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.confirm-question {
  padding-top: 12px;
  border-top: 1px solid #ffe0b2;
}

.confirm-question p {
  margin: 0;
  font-size: 14px;
  color: #5d4037;
  font-weight: 500;
}

.confirm-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.confirm-actions .btn {
  flex: 1;
  min-width: auto;
}

.confirm-actions .btn-primary {
  background-color: #ff9800;
}

.confirm-actions .btn-primary:hover {
  background-color: #f57c00;
}

/* 响应式确认对话框 */
@media (max-width: 480px) {
  .confirm-info {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  
  .confirm-actions {
    flex-direction: column-reverse;
  }
  
  .confirm-actions .btn {
    width: 100%;
  }
  
  .duplicate-item {
    flex-direction: column;
    gap: 4px;
  }
  
  .duplicate-note {
    white-space: normal;
    word-break: break-all;
  }
}
</style>
