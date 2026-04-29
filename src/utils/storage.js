const PETS_KEY = 'pet_care_pets'
const CHECKINS_KEY = 'pet_care_checkins'

// 生成唯一ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 宠物数据操作
export function getPets() {
  const pets = localStorage.getItem(PETS_KEY)
  return pets ? JSON.parse(pets) : []
}

export function getPet(id) {
  const pets = getPets()
  return pets.find(pet => pet.id === id)
}

export function addPet(pet) {
  const pets = getPets()
  const newPet = {
    id: generateId(),
    ...pet,
    createdAt: new Date().toISOString()
  }
  pets.push(newPet)
  localStorage.setItem(PETS_KEY, JSON.stringify(pets))
  return newPet
}

export function updatePet(id, updatedPet) {
  const pets = getPets()
  const index = pets.findIndex(pet => pet.id === id)
  if (index !== -1) {
    pets[index] = {
      ...pets[index],
      ...updatedPet,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem(PETS_KEY, JSON.stringify(pets))
    return pets[index]
  }
  return null
}

export function deletePet(id) {
  const pets = getPets()
  const checkins = getCheckins()
  
  // 删除宠物相关的打卡记录
  const updatedCheckins = checkins.filter(checkin => checkin.petId !== id)
  localStorage.setItem(CHECKINS_KEY, JSON.stringify(updatedCheckins))
  
  // 删除宠物
  const updatedPets = pets.filter(pet => pet.id !== id)
  localStorage.setItem(PETS_KEY, JSON.stringify(updatedPets))
}

// 打卡记录数据操作
export function getCheckins() {
  const checkins = localStorage.getItem(CHECKINS_KEY)
  return checkins ? JSON.parse(checkins) : []
}

export function getCheckinsByPetId(petId) {
  const checkins = getCheckins()
  return checkins.filter(checkin => checkin.petId === petId)
}

export function getCheckinsByType(type) {
  const checkins = getCheckins()
  return checkins.filter(checkin => checkin.type === type)
}

export function getCheckinsByDate(date) {
  const checkins = getCheckins()
  return checkins.filter(checkin => checkin.date === date)
}

export function getCheckinsByFilter(filter) {
  const { petId, type, startDate, endDate } = filter
  let checkins = getCheckins()
  
  if (petId) {
    checkins = checkins.filter(checkin => checkin.petId === petId)
  }
  
  if (type) {
    checkins = checkins.filter(checkin => checkin.type === type)
  }
  
  if (startDate) {
    checkins = checkins.filter(checkin => checkin.date >= startDate)
  }
  
  if (endDate) {
    checkins = checkins.filter(checkin => checkin.date <= endDate)
  }
  
  return checkins.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function addCheckin(checkin) {
  const checkins = getCheckins()
  const newCheckin = {
    id: generateId(),
    ...checkin,
    createdAt: new Date().toISOString()
  }
  checkins.push(newCheckin)
  localStorage.setItem(CHECKINS_KEY, JSON.stringify(checkins))
  return newCheckin
}

export function updateCheckin(id, updatedCheckin) {
  const checkins = getCheckins()
  const index = checkins.findIndex(checkin => checkin.id === id)
  if (index !== -1) {
    checkins[index] = {
      ...checkins[index],
      ...updatedCheckin,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem(CHECKINS_KEY, JSON.stringify(checkins))
    return checkins[index]
  }
  return null
}

export function deleteCheckin(id) {
  const checkins = getCheckins()
  const updatedCheckins = checkins.filter(checkin => checkin.id !== id)
  localStorage.setItem(CHECKINS_KEY, JSON.stringify(updatedCheckins))
}

// 获取今日打卡记录
export function getTodayCheckins() {
  const today = new Date().toISOString().split('T')[0]
  return getCheckinsByDate(today)
}

// 获取宠物最近的打卡记录
export function getPetLastCheckin(petId, type) {
  const checkins = getCheckins()
    .filter(checkin => checkin.petId === petId && checkin.type === type)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  
  return checkins[0] || null
}

// 获取统计信息
export function getStats() {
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
}
