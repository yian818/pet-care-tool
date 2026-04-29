import { showError, showWarning } from './message'

const PETS_KEY = 'pet_care_pets'
const CHECKINS_KEY = 'pet_care_checkins'
const STORAGE_VERSION = '1.0.0'

// 检查 localStorage 是否可用
function isLocalStorageAvailable() {
  try {
    const test = '__storage_test__'
    localStorage.setItem(test, test)
    localStorage.removeItem(test)
    return true
  } catch (e) {
    return false
  }
}

// 生成唯一ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 验证宠物数据
function validatePetData(pet) {
  const errors = []
  
  if (!pet || typeof pet !== 'object') {
    errors.push('宠物数据格式错误')
    return { valid: false, errors }
  }
  
  if (!pet.name || typeof pet.name !== 'string' || pet.name.trim() === '') {
    errors.push('宠物名称不能为空')
  }
  
  if (!pet.type || typeof pet.type !== 'string') {
    errors.push('宠物类型不能为空')
  }
  
  const validTypes = ['dog', 'cat', 'bird', 'fish', 'hamster', 'other']
  if (!validTypes.includes(pet.type)) {
    errors.push(`宠物类型无效，有效类型: ${validTypes.join(', ')}`)
  }
  
  if (pet.age !== undefined && pet.age !== '') {
    const age = Number(pet.age)
    if (isNaN(age) || age < 0) {
      errors.push('宠物年龄必须是非负数字')
    }
  }
  
  if (pet.gender !== undefined && pet.gender !== '') {
    const validGenders = ['male', 'female', 'unknown']
    if (!validGenders.includes(pet.gender)) {
      errors.push(`宠物性别无效，有效性别: ${validGenders.join(', ')}`)
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

// 验证打卡数据
function validateCheckinData(checkin) {
  const errors = []
  
  if (!checkin || typeof checkin !== 'object') {
    errors.push('打卡数据格式错误')
    return { valid: false, errors }
  }
  
  if (!checkin.petId || typeof checkin.petId !== 'string' || checkin.petId.trim() === '') {
    errors.push('宠物ID不能为空')
  }
  
  if (!checkin.type || typeof checkin.type !== 'string') {
    errors.push('打卡类型不能为空')
  }
  
  const validTypes = ['feed', 'bath', 'deworm']
  if (!validTypes.includes(checkin.type)) {
    errors.push(`打卡类型无效，有效类型: ${validTypes.join(', ')}`)
  }
  
  if (!checkin.date || typeof checkin.date !== 'string') {
    errors.push('打卡日期不能为空')
  }
  
  // 验证日期格式 YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(checkin.date)) {
    errors.push('打卡日期格式错误，应为 YYYY-MM-DD')
  } else {
    // 验证日期有效性
    const date = new Date(checkin.date)
    if (isNaN(date.getTime())) {
      errors.push('打卡日期无效')
    }
  }
  
  if (!checkin.time || typeof checkin.time !== 'string') {
    errors.push('打卡时间不能为空')
  }
  
  // 验证时间格式 HH:MM
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
  if (!timeRegex.test(checkin.time)) {
    errors.push('打卡时间格式错误，应为 HH:MM')
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

// 安全地获取 localStorage 数据
function safeGetItem(key) {
  if (!isLocalStorageAvailable()) {
    return null
  }
  
  try {
    const value = localStorage.getItem(key)
    return value
  } catch (e) {
    console.error(`读取 localStorage 失败 (${key}):`, e)
    showError(`读取数据失败: ${e.message}`)
    return null
  }
}

// 安全地设置 localStorage 数据
function safeSetItem(key, value) {
  if (!isLocalStorageAvailable()) {
    showError('本地存储不可用，数据无法保存')
    return false
  }
  
  try {
    localStorage.setItem(key, value)
    return true
  } catch (e) {
    console.error(`写入 localStorage 失败 (${key}):`, e)
    
    if (e.name === 'QuotaExceededError') {
      showError('存储空间已满，请清理一些数据后重试')
    } else {
      showError(`保存数据失败: ${e.message}`)
    }
    
    return false
  }
}

// 安全地解析 JSON
function safeParse(jsonString, defaultValue = []) {
  if (!jsonString) {
    return defaultValue
  }
  
  try {
    return JSON.parse(jsonString)
  } catch (e) {
    console.error('JSON 解析失败:', e)
    showWarning('数据格式损坏，已重置为默认值')
    return defaultValue
  }
}

// 宠物数据操作
export function getPets() {
  const petsJson = safeGetItem(PETS_KEY)
  return safeParse(petsJson, [])
}

export function getPet(id) {
  if (!id || typeof id !== 'string') {
    console.warn('getPet: 无效的宠物ID')
    return null
  }
  
  const pets = getPets()
  return pets.find(pet => pet.id === id) || null
}

export function addPet(pet) {
  const validation = validatePetData(pet)
  if (!validation.valid) {
    const errorMsg = validation.errors.join('; ')
    showError(`宠物数据验证失败: ${errorMsg}`)
    return null
  }
  
  const pets = getPets()
  const newPet = {
    id: generateId(),
    name: pet.name.trim(),
    type: pet.type,
    breed: pet.breed ? pet.breed.trim() : '',
    age: pet.age !== undefined && pet.age !== '' ? Number(pet.age) : null,
    gender: pet.gender || '',
    notes: pet.notes ? pet.notes.trim() : '',
    createdAt: new Date().toISOString()
  }
  
  pets.push(newPet)
  
  if (safeSetItem(PETS_KEY, JSON.stringify(pets))) {
    return newPet
  }
  
  return null
}

export function updatePet(id, updatedPet) {
  if (!id || typeof id !== 'string') {
    showError('无效的宠物ID')
    return null
  }
  
  const pets = getPets()
  const index = pets.findIndex(pet => pet.id === id)
  
  if (index === -1) {
    showError('未找到要更新的宠物')
    return null
  }
  
  // 合并现有数据和新数据进行验证
  const petToValidate = {
    ...pets[index],
    ...updatedPet
  }
  
  const validation = validatePetData(petToValidate)
  if (!validation.valid) {
    const errorMsg = validation.errors.join('; ')
    showError(`宠物数据验证失败: ${errorMsg}`)
    return null
  }
  
  // 只更新提供的字段
  if (updatedPet.name !== undefined) {
    pets[index].name = updatedPet.name.trim()
  }
  if (updatedPet.type !== undefined) {
    pets[index].type = updatedPet.type
  }
  if (updatedPet.breed !== undefined) {
    pets[index].breed = updatedPet.breed ? updatedPet.breed.trim() : ''
  }
  if (updatedPet.age !== undefined) {
    pets[index].age = updatedPet.age !== '' ? Number(updatedPet.age) : null
  }
  if (updatedPet.gender !== undefined) {
    pets[index].gender = updatedPet.gender
  }
  if (updatedPet.notes !== undefined) {
    pets[index].notes = updatedPet.notes ? updatedPet.notes.trim() : ''
  }
  
  pets[index].updatedAt = new Date().toISOString()
  
  if (safeSetItem(PETS_KEY, JSON.stringify(pets))) {
    return pets[index]
  }
  
  return null
}

export function deletePet(id) {
  if (!id || typeof id !== 'string') {
    showError('无效的宠物ID')
    return false
  }
  
  const pets = getPets()
  const checkins = getCheckins()
  
  const petToDelete = pets.find(pet => pet.id === id)
  if (!petToDelete) {
    showError('未找到要删除的宠物')
    return false
  }
  
  // 删除宠物相关的打卡记录
  const updatedCheckins = checkins.filter(checkin => checkin.petId !== id)
  
  // 删除宠物
  const updatedPets = pets.filter(pet => pet.id !== id)
  
  const checkinsSaved = safeSetItem(CHECKINS_KEY, JSON.stringify(updatedCheckins))
  const petsSaved = safeSetItem(PETS_KEY, JSON.stringify(updatedPets))
  
  return checkinsSaved && petsSaved
}

// 打卡记录数据操作
export function getCheckins() {
  const checkinsJson = safeGetItem(CHECKINS_KEY)
  return safeParse(checkinsJson, [])
}

export function getCheckinsByPetId(petId) {
  if (!petId || typeof petId !== 'string') {
    console.warn('getCheckinsByPetId: 无效的宠物ID')
    return []
  }
  
  const checkins = getCheckins()
  return checkins.filter(checkin => checkin.petId === petId)
}

export function getCheckinsByType(type) {
  if (!type || typeof type !== 'string') {
    console.warn('getCheckinsByType: 无效的打卡类型')
    return []
  }
  
  const checkins = getCheckins()
  return checkins.filter(checkin => checkin.type === type)
}

export function getCheckinsByDate(date) {
  if (!date || typeof date !== 'string') {
    console.warn('getCheckinsByDate: 无效的日期')
    return []
  }
  
  const checkins = getCheckins()
  return checkins.filter(checkin => checkin.date === date)
}

// 获取同一天同一宠物同一类型的打卡记录
export function getCheckinsByPetTypeDate(petId, type, date) {
  if (!petId || typeof petId !== 'string') {
    console.warn('getCheckinsByPetTypeDate: 无效的宠物ID')
    return []
  }
  
  if (!type || typeof type !== 'string') {
    console.warn('getCheckinsByPetTypeDate: 无效的打卡类型')
    return []
  }
  
  if (!date || typeof date !== 'string') {
    console.warn('getCheckinsByPetTypeDate: 无效的日期')
    return []
  }
  
  const checkins = getCheckins()
  return checkins.filter(checkin => 
    checkin.petId === petId && 
    checkin.type === type && 
    checkin.date === date
  )
}

// 检查是否存在同一天同一宠物同一类型的打卡记录
export function hasDuplicateCheckin(petId, type, date) {
  const duplicates = getCheckinsByPetTypeDate(petId, type, date)
  return duplicates.length > 0
}

// 验证日期范围
function validateDateRange(startDate, endDate) {
  const errors = []
  
  if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    errors.push('开始日期格式错误')
  }
  
  if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    errors.push('结束日期格式错误')
  }
  
  if (startDate && endDate) {
    const start = new Date(startDate)
    const end = new Date(endDate)
    
    if (isNaN(start.getTime())) {
      errors.push('开始日期无效')
    }
    if (isNaN(end.getTime())) {
      errors.push('结束日期无效')
    }
    
    if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && start > end) {
      errors.push('开始日期不能晚于结束日期')
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

export function getCheckinsByFilter(filter = {}) {
  const { petId, type, startDate, endDate } = filter
  
  // 验证日期范围
  if (startDate || endDate) {
    const dateValidation = validateDateRange(startDate, endDate)
    if (!dateValidation.valid) {
      showWarning(dateValidation.errors.join('; '))
      return []
    }
  }
  
  let checkins = getCheckins()
  
  // 按宠物ID筛选
  if (petId && typeof petId === 'string' && petId.trim() !== '') {
    checkins = checkins.filter(checkin => checkin.petId === petId.trim())
  }
  
  // 按类型筛选
  if (type && typeof type === 'string' && type.trim() !== '') {
    const validTypes = ['feed', 'bath', 'deworm']
    if (validTypes.includes(type.trim())) {
      checkins = checkins.filter(checkin => checkin.type === type.trim())
    } else {
      console.warn(`getCheckinsByFilter: 无效的打卡类型 "${type}"`)
    }
  }
  
  // 按开始日期筛选
  if (startDate && typeof startDate === 'string' && startDate.trim() !== '') {
    checkins = checkins.filter(checkin => checkin.date >= startDate.trim())
  }
  
  // 按结束日期筛选
  if (endDate && typeof endDate === 'string' && endDate.trim() !== '') {
    checkins = checkins.filter(checkin => checkin.date <= endDate.trim())
  }
  
  // 按创建时间降序排序
  return checkins.sort((a, b) => {
    const dateA = new Date(a.createdAt)
    const dateB = new Date(b.createdAt)
    return dateB - dateA
  })
}

export function addCheckin(checkin) {
  const validation = validateCheckinData(checkin)
  if (!validation.valid) {
    const errorMsg = validation.errors.join('; ')
    showError(`打卡数据验证失败: ${errorMsg}`)
    return null
  }
  
  // 验证宠物是否存在
  const pets = getPets()
  const petExists = pets.some(pet => pet.id === checkin.petId)
  if (!petExists) {
    showError('指定的宠物不存在')
    return null
  }
  
  const checkins = getCheckins()
  const newCheckin = {
    id: generateId(),
    petId: checkin.petId,
    type: checkin.type,
    date: checkin.date,
    time: checkin.time,
    note: checkin.note ? checkin.note.trim() : '',
    createdAt: new Date().toISOString()
  }
  
  checkins.push(newCheckin)
  
  if (safeSetItem(CHECKINS_KEY, JSON.stringify(checkins))) {
    return newCheckin
  }
  
  return null
}

export function updateCheckin(id, updatedCheckin) {
  if (!id || typeof id !== 'string') {
    showError('无效的打卡记录ID')
    return null
  }
  
  const checkins = getCheckins()
  const index = checkins.findIndex(checkin => checkin.id === id)
  
  if (index === -1) {
    showError('未找到要更新的打卡记录')
    return null
  }
  
  // 合并现有数据和新数据进行验证
  const checkinToValidate = {
    ...checkins[index],
    ...updatedCheckin
  }
  
  const validation = validateCheckinData(checkinToValidate)
  if (!validation.valid) {
    const errorMsg = validation.errors.join('; ')
    showError(`打卡数据验证失败: ${errorMsg}`)
    return null
  }
  
  // 如果更新了宠物ID，验证新宠物是否存在
  if (updatedCheckin.petId !== undefined && updatedCheckin.petId !== checkins[index].petId) {
    const pets = getPets()
    const petExists = pets.some(pet => pet.id === updatedCheckin.petId)
    if (!petExists) {
      showError('指定的宠物不存在')
      return null
    }
  }
  
  // 只更新提供的字段
  if (updatedCheckin.petId !== undefined) {
    checkins[index].petId = updatedCheckin.petId
  }
  if (updatedCheckin.type !== undefined) {
    checkins[index].type = updatedCheckin.type
  }
  if (updatedCheckin.date !== undefined) {
    checkins[index].date = updatedCheckin.date
  }
  if (updatedCheckin.time !== undefined) {
    checkins[index].time = updatedCheckin.time
  }
  if (updatedCheckin.note !== undefined) {
    checkins[index].note = updatedCheckin.note ? updatedCheckin.note.trim() : ''
  }
  
  checkins[index].updatedAt = new Date().toISOString()
  
  if (safeSetItem(CHECKINS_KEY, JSON.stringify(checkins))) {
    return checkins[index]
  }
  
  return null
}

export function deleteCheckin(id) {
  if (!id || typeof id !== 'string') {
    showError('无效的打卡记录ID')
    return false
  }
  
  const checkins = getCheckins()
  const checkinToDelete = checkins.find(checkin => checkin.id === id)
  
  if (!checkinToDelete) {
    showError('未找到要删除的打卡记录')
    return false
  }
  
  const updatedCheckins = checkins.filter(checkin => checkin.id !== id)
  
  return safeSetItem(CHECKINS_KEY, JSON.stringify(updatedCheckins))
}

// 获取今日打卡记录
export function getTodayCheckins() {
  try {
    const today = new Date().toISOString().split('T')[0]
    return getCheckinsByDate(today)
  } catch (e) {
    console.error('获取今日打卡记录失败:', e)
    showError('获取今日打卡记录失败')
    return []
  }
}

// 获取宠物最近的打卡记录
export function getPetLastCheckin(petId, type) {
  if (!petId || typeof petId !== 'string') {
    console.warn('getPetLastCheckin: 无效的宠物ID')
    return null
  }
  
  if (!type || typeof type !== 'string') {
    console.warn('getPetLastCheckin: 无效的打卡类型')
    return null
  }
  
  try {
    const checkins = getCheckins()
      .filter(checkin => checkin.petId === petId && checkin.type === type)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    
    return checkins[0] || null
  } catch (e) {
    console.error('获取宠物最近打卡记录失败:', e)
    return null
  }
}

// 获取统计信息
export function getStats() {
  try {
    const pets = getPets()
    const checkins = getCheckins()
    const today = new Date().toISOString().split('T')[0]
    
    const todayCheckins = checkins.filter(checkin => checkin.date === today)
    const feedCheckins = checkins.filter(checkin => checkin.type === 'feed')
    const bathCheckins = checkins.filter(checkin => checkin.type === 'bath')
    const dewormCheckins = checkins.filter(checkin => checkin.type === 'deworm')
    
    return {
      totalPets: pets.length,
      totalCheckins: checkins.length,
      todayCheckins: todayCheckins.length,
      feedCheckins: feedCheckins.length,
      bathCheckins: bathCheckins.length,
      dewormCheckins: dewormCheckins.length
    }
  } catch (e) {
    console.error('获取统计信息失败:', e)
    showError('获取统计信息失败')
    return {
      totalPets: 0,
      totalCheckins: 0,
      todayCheckins: 0,
      feedCheckins: 0,
      bathCheckins: 0,
      dewormCheckins: 0
    }
  }
}

// 导出数据
export function exportData() {
  try {
    const data = {
      version: STORAGE_VERSION,
      exportDate: new Date().toISOString(),
      pets: getPets(),
      checkins: getCheckins()
    }
    
    return JSON.stringify(data, null, 2)
  } catch (e) {
    console.error('导出数据失败:', e)
    showError('导出数据失败')
    return null
  }
}

// 导入数据
export function importData(jsonData) {
  if (!jsonData || typeof jsonData !== 'string') {
    showError('无效的导入数据')
    return false
  }
  
  try {
    const data = JSON.parse(jsonData)
    
    // 验证数据结构
    if (!data.pets || !Array.isArray(data.pets)) {
      showError('导入数据格式错误：缺少宠物数据')
      return false
    }
    
    if (!data.checkins || !Array.isArray(data.checkins)) {
      showError('导入数据格式错误：缺少打卡记录')
      return false
    }
    
    // 保存数据
    const petsSaved = safeSetItem(PETS_KEY, JSON.stringify(data.pets))
    const checkinsSaved = safeSetItem(CHECKINS_KEY, JSON.stringify(data.checkins))
    
    return petsSaved && checkinsSaved
  } catch (e) {
    console.error('导入数据失败:', e)
    showError(`导入数据失败: ${e.message}`)
    return false
  }
}

// 清空所有数据
export function clearAllData() {
  try {
    localStorage.removeItem(PETS_KEY)
    localStorage.removeItem(CHECKINS_KEY)
    return true
  } catch (e) {
    console.error('清空数据失败:', e)
    showError('清空数据失败')
    return false
  }
}

export default {
  getPets,
  getPet,
  addPet,
  updatePet,
  deletePet,
  getCheckins,
  getCheckinsByPetId,
  getCheckinsByType,
  getCheckinsByDate,
  getCheckinsByPetTypeDate,
  hasDuplicateCheckin,
  getCheckinsByFilter,
  addCheckin,
  updateCheckin,
  deleteCheckin,
  getTodayCheckins,
  getPetLastCheckin,
  getStats,
  exportData,
  importData,
  clearAllData,
  isLocalStorageAvailable
}
