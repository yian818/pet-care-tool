<template>
  <div class="pets-view">
    <div class="section-header">
      <h2>宠物管理</h2>
      <button class="btn btn-primary" @click="openAddModal">
        <span class="btn-icon">+</span>
        添加宠物
      </button>
    </div>
    
    <!-- 统计信息 -->
    <div v-if="pets.length > 0" class="stats-bar">
      <div class="stat-item">
        <span class="stat-label">总宠物数</span>
        <span class="stat-value">{{ pets.length }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">狗</span>
        <span class="stat-value">{{ dogCount }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">猫</span>
        <span class="stat-value">{{ catCount }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">其他</span>
        <span class="stat-value">{{ otherCount }}</span>
      </div>
    </div>
    
    <!-- 宠物列表 -->
    <div v-if="pets.length > 0" class="pets-list">
      <div v-for="pet in pets" :key="pet.id" class="pet-card">
        <div class="pet-header">
          <div class="pet-icon" :class="pet.type">
            {{ getPetIcon(pet.type) }}
          </div>
          <div class="pet-info">
            <h3 class="pet-name">{{ pet.name }}</h3>
            <p class="pet-type">{{ getTypeName(pet.type) }}</p>
          </div>
        </div>
        
        <div class="pet-details">
          <div class="detail-item" v-if="pet.breed">
            <span class="detail-label">品种:</span>
            <span class="detail-value">{{ pet.breed }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">年龄:</span>
            <span class="detail-value">{{ pet.age !== null && pet.age !== undefined ? pet.age + ' 岁' : '未知' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">性别:</span>
            <span class="detail-value">{{ getGenderName(pet.gender) }}</span>
          </div>
          <div class="detail-item" v-if="pet.notes">
            <span class="detail-label">备注:</span>
            <span class="detail-value">{{ pet.notes }}</span>
          </div>
        </div>
        
        <div class="pet-actions">
          <button class="btn btn-secondary btn-sm" @click="openEditModal(pet)">
            编辑
          </button>
          <button class="btn btn-danger btn-sm" @click="confirmDelete(pet)">
            删除
          </button>
        </div>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <div class="empty-icon">🐾</div>
      <h3>暂无宠物</h3>
      <p>点击上方"添加宠物"按钮开始添加您的宠物吧！</p>
      <button class="btn btn-primary" @click="openAddModal">
        添加第一个宠物
      </button>
    </div>
    
    <!-- 添加/编辑宠物模态框 -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h2>
            <span class="modal-icon">{{ editingPet ? '✏️' : '➕' }}</span>
            {{ editingPet ? '编辑宠物' : '添加宠物' }}
          </h2>
          <button class="modal-close" @click="closeModal">&times;</button>
        </div>
        
        <form @submit.prevent="savePet" class="pet-form">
          <div class="form-row">
            <div class="form-group">
              <label for="pet-name">宠物名称 <span class="required">*</span></label>
              <input 
                id="pet-name" 
                v-model="petForm.name" 
                type="text" 
                required 
                placeholder="请输入宠物名称"
                maxlength="20"
              />
              <div class="char-count">{{ petForm.name.length }}/20</div>
            </div>
            <div class="form-group">
              <label for="pet-type">宠物类型 <span class="required">*</span></label>
              <select id="pet-type" v-model="petForm.type" required>
                <option value="" disabled>请选择宠物类型</option>
                <option value="dog">🐕 狗</option>
                <option value="cat">🐱 猫</option>
                <option value="bird">🐦 鸟</option>
                <option value="fish">🐟 鱼</option>
                <option value="hamster">🐹 仓鼠</option>
                <option value="other">🐾 其他</option>
              </select>
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-group">
            <label for="pet-breed">品种 <span class="optional">(可选)</span></label>
            <input 
              id="pet-breed" 
              v-model="petForm.breed" 
              type="text" 
              placeholder="例如：金毛、布偶等"
              maxlength="30"
            />
          </div>
          <div class="form-group">
            <label for="pet-age">年龄（岁） <span class="optional">(可选)</span></label>
            <input 
              id="pet-age" 
              v-model.number="petForm.age" 
              type="number" 
              min="0" 
              max="50"
              placeholder="请输入年龄"
            />
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="pet-gender">性别 <span class="optional">(可选)</span></label>
            <select id="pet-gender" v-model="petForm.gender">
              <option value="" disabled>请选择性别</option>
              <option value="male">♂ 公</option>
              <option value="female">♀ 母</option>
              <option value="unknown">❓ 未知</option>
            </select>
          </div>
          <div class="form-group">
            <!-- 占位，保持布局平衡 -->
          </div>
        </div>
        
        <div class="form-group">
          <label for="pet-notes">备注 <span class="optional">(可选)</span></label>
          <textarea 
            id="pet-notes" 
            v-model="petForm.notes" 
            rows="3" 
            placeholder="可以记录一些特殊注意事项、健康状况等..."
            maxlength="200"
          ></textarea>
          <div class="char-count">{{ petForm.notes.length }}/200</div>
        </div>
        
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="closeModal" :disabled="isSubmitting">
            取消
          </button>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            <span v-if="isSubmitting">保存中...</span>
            <span v-else>{{ editingPet ? '保存修改' : '添加宠物' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { getPets, addPet, updatePet, deletePet } from '../utils/storage'
import { showSuccess, showError, showWarning } from '../utils/message'

const pets = ref([])
const showModal = ref(false)
const editingPet = ref(null)
const isSubmitting = ref(false)

const petForm = reactive({
  name: '',
  type: '',
  breed: '',
  age: '',
  gender: '',
  notes: ''
})

// 计算各类宠物数量
const dogCount = computed(() => {
  return pets.value.filter(p => p.type === 'dog').length
})

const catCount = computed(() => {
  return pets.value.filter(p => p.type === 'cat').length
})

const otherCount = computed(() => {
  return pets.value.filter(p => !['dog', 'cat'].includes(p.type)).length
})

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

function openAddModal() {
  resetForm()
  editingPet.value = null
  showModal.value = true
}

function openEditModal(pet) {
  if (!pet || !pet.id) {
    showError('无效的宠物数据')
    return
  }
  
  editingPet.value = pet
  petForm.name = pet.name
  petForm.type = pet.type
  petForm.breed = pet.breed || ''
  petForm.age = pet.age !== null && pet.age !== undefined ? pet.age : ''
  petForm.gender = pet.gender || ''
  petForm.notes = pet.notes || ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingPet.value = null
  isSubmitting.value = false
  resetForm()
}

function resetForm() {
  petForm.name = ''
  petForm.type = ''
  petForm.breed = ''
  petForm.age = ''
  petForm.gender = ''
  petForm.notes = ''
}

async function savePet() {
  // 验证必填字段
  if (!petForm.name || petForm.name.trim() === '') {
    showWarning('请输入宠物名称')
    return
  }
  
  if (!petForm.type) {
    showWarning('请选择宠物类型')
    return
  }
  
  // 验证年龄（如果填写了）
  if (petForm.age !== '' && petForm.age !== null && petForm.age !== undefined) {
    const age = Number(petForm.age)
    if (isNaN(age) || age < 0) {
      showWarning('年龄必须是非负数字')
      return
    }
  }
  
  isSubmitting.value = true
  
  try {
    const petData = {
      name: petForm.name.trim(),
      type: petForm.type,
      breed: petForm.breed ? petForm.breed.trim() : '',
      age: petForm.age !== '' ? Number(petForm.age) : null,
      gender: petForm.gender || '',
      notes: petForm.notes ? petForm.notes.trim() : ''
    }
    
    let result
    
    if (editingPet.value) {
      result = updatePet(editingPet.value.id, petData)
      if (result) {
        showSuccess(`宠物 "${petData.name}" 信息已更新！`)
      }
    } else {
      result = addPet(petData)
      if (result) {
        showSuccess(`宠物 "${petData.name}" 添加成功！`)
      }
    }
    
    if (result) {
      closeModal()
      loadPets()
    }
    // else 情况已经在 addPet/updatePet 中通过 showError 提示了
  } catch (error) {
    console.error('保存宠物失败:', error)
    showError('保存失败，请重试')
  } finally {
    isSubmitting.value = false
  }
}

function confirmDelete(pet) {
  if (!pet || !pet.id) {
    showError('无效的宠物数据')
    return
  }
  
  if (confirm(`确定要删除宠物 "${pet.name}" 吗？\n\n⚠️ 警告：这将同时删除该宠物的所有打卡记录，此操作无法撤销。")) {
    const success = deletePet(pet.id)
    if (success) {
      showSuccess(`宠物 "${pet.name}" 已删除`)
      loadPets()
    }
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

function getGenderName(gender) {
  const genderMap = {
    male: '公',
    female: '母',
    unknown: '未知'
  }
  return genderMap[gender] || '未知'
}

function getPetIcon(type) {
  const iconMap = {
    dog: '🐕',
    cat: '🐱',
    bird: '🐦',
    fish: '🐟',
    hamster: '🐹',
    other: '🐾'
  }
  return iconMap[type] || '🐾'
}
</script>

<style scoped>
.pets-view {
  max-width: 900px;
  margin: 0 auto;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 24px;
  color: #333;
  margin: 0;
}

.btn-icon {
  margin-right: 6px;
  font-weight: bold;
}

/* 统计栏 */
.stats-bar {
  display: flex;
  gap: 20px;
  padding: 16px 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0 16px;
  border-right: 1px solid #eee;
}

.stat-item:last-child {
  border-right: none;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #4caf50;
}

/* 宠物列表 */
.pets-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.pet-card {
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 20px;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.pet-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.pet-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.pet-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.pet-icon.dog {
  background-color: #fff8e1;
}

.pet-icon.cat {
  background-color: #e8f5e9;
}

.pet-icon.bird {
  background-color: #fff3e0;
}

.pet-icon.fish {
  background-color: #e3f2fd;
}

.pet-icon.hamster {
  background-color: #fce4ec;
}

.pet-icon.other {
  background-color: #f5f5f5;
}

.pet-info {
  flex: 1;
}

.pet-name {
  font-size: 20px;
  margin: 0;
  color: #333;
}

.pet-type {
  font-size: 14px;
  color: #666;
  margin: 4px 0 0;
}

.pet-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  font-size: 14px;
}

.detail-label {
  color: #999;
  min-width: 50px;
}

.detail-value {
  color: #333;
  flex: 1;
  word-break: break-all;
}

.pet-actions {
  display: flex;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.pet-actions .btn {
  flex: 1;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 14px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 12px;
}

.empty-state p {
  color: #666;
  margin-bottom: 24px;
  line-height: 1.6;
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
  max-width: 550px;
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
  margin-bottom: 24px;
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

/* 表单样式 */
.pet-form .form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

@media (max-width: 480px) {
  .pet-form .form-row {
    grid-template-columns: 1fr;
  }
}

.pet-form .form-group {
  margin-bottom: 16px;
}

.pet-form label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #555;
}

.required {
  color: #f44336;
}

.optional {
  color: #999;
  font-weight: normal;
}

.pet-form input,
.pet-form select,
.pet-form textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s;
  font-family: inherit;
  box-sizing: border-box;
}

.pet-form input:focus,
.pet-form select:focus,
.pet-form textarea:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.pet-form textarea {
  resize: vertical;
  min-height: 80px;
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

@media (max-width: 600px) {
  .section-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .section-header .btn {
    width: 100%;
  }

  .stats-bar {
    justify-content: center;
  }

  .stat-item {
    border-right: none;
    border-bottom: 1px solid #eee;
    padding: 8px 16px;
  }

  .stat-item:last-child {
    border-bottom: none;
  }

  .pets-list {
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
</style>
