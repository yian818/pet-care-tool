<template>
  <div class="pets-view">
    <div class="section-header">
      <h2>宠物管理</h2>
      <button class="btn btn-primary" @click="openAddModal">添加宠物</button>
    </div>
    
    <!-- 宠物列表 -->
    <div v-if="pets.length > 0" class="pets-list">
      <div v-for="pet in pets" :key="pet.id" class="pet-item">
        <div class="pet-info">
          <h3>{{ pet.name }}</h3>
          <p>品种: {{ pet.breed || '未知' }} | 年龄: {{ pet.age || '未知' }} 岁 | 性别: {{ getGenderName(pet.gender) }}</p>
          <p>类型: {{ getTypeName(pet.type) }}</p>
        </div>
        <div class="pet-actions">
          <button class="btn btn-secondary" @click="openEditModal(pet)">编辑</button>
          <button class="btn btn-danger" @click="confirmDelete(pet)">删除</button>
        </div>
      </div>
    </div>
    <div v-else class="empty-state">
      <h3>暂无宠物</h3>
      <p>点击上方"添加宠物"按钮开始添加您的宠物吧！</p>
    </div>
    
    <!-- 添加/编辑宠物模态框 -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h2>{{ editingPet ? '编辑宠物' : '添加宠物' }}</h2>
          <button class="modal-close" @click="closeModal">&times;</button>
        </div>
        <form @submit.prevent="savePet">
          <div class="form-group">
            <label for="pet-name">宠物名称 *</label>
            <input 
              id="pet-name" 
              v-model="petForm.name" 
              type="text" 
              required 
              placeholder="请输入宠物名称"
            />
          </div>
          <div class="form-group">
            <label for="pet-type">宠物类型 *</label>
            <select id="pet-type" v-model="petForm.type" required>
              <option value="">请选择宠物类型</option>
              <option value="dog">狗</option>
              <option value="cat">猫</option>
              <option value="bird">鸟</option>
              <option value="fish">鱼</option>
              <option value="hamster">仓鼠</option>
              <option value="other">其他</option>
            </select>
          </div>
          <div class="form-group">
            <label for="pet-breed">品种</label>
            <input 
              id="pet-breed" 
              v-model="petForm.breed" 
              type="text" 
              placeholder="请输入品种（可选）"
            />
          </div>
          <div class="form-group">
            <label for="pet-age">年龄（岁）</label>
            <input 
              id="pet-age" 
              v-model.number="petForm.age" 
              type="number" 
              min="0" 
              placeholder="请输入年龄（可选）"
            />
          </div>
          <div class="form-group">
            <label for="pet-gender">性别</label>
            <select id="pet-gender" v-model="petForm.gender">
              <option value="">请选择性别</option>
              <option value="male">公</option>
              <option value="female">母</option>
              <option value="unknown">未知</option>
            </select>
          </div>
          <div class="form-group">
            <label for="pet-notes">备注</label>
            <textarea 
              id="pet-notes" 
              v-model="petForm.notes" 
              rows="3" 
              placeholder="请输入备注信息（可选）"
            ></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeModal">取消</button>
            <button type="submit" class="btn btn-primary">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { getPets, addPet, updatePet, deletePet } from '../utils/storage'

const pets = ref([])
const showModal = ref(false)
const editingPet = ref(null)

const petForm = reactive({
  name: '',
  type: '',
  breed: '',
  age: '',
  gender: '',
  notes: ''
})

onMounted(() => {
  loadPets()
})

function loadPets() {
  pets.value = getPets()
}

function openAddModal() {
  resetForm()
  editingPet.value = null
  showModal.value = true
}

function openEditModal(pet) {
  editingPet.value = pet
  petForm.name = pet.name
  petForm.type = pet.type
  petForm.breed = pet.breed || ''
  petForm.age = pet.age || ''
  petForm.gender = pet.gender || ''
  petForm.notes = pet.notes || ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingPet.value = null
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

function savePet() {
  if (!petForm.name || !petForm.type) {
    alert('请填写宠物名称和类型')
    return
  }
  
  const petData = {
    name: petForm.name,
    type: petForm.type,
    breed: petForm.breed,
    age: petForm.age,
    gender: petForm.gender,
    notes: petForm.notes
  }
  
  if (editingPet.value) {
    updatePet(editingPet.value.id, petData)
  } else {
    addPet(petData)
  }
  
  closeModal()
  loadPets()
}

function confirmDelete(pet) {
  if (confirm(`确定要删除宠物 "${pet.name}" 吗？这将同时删除该宠物的所有打卡记录。`)) {
    deletePet(pet.id)
    loadPets()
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
</script>

<style scoped>
.pets-view {
  max-width: 800px;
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
}

.pets-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
</style>
