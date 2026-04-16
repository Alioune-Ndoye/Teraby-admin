import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as api from '../api/team.js'

export const useTeamStore = defineStore('team', () => {
  const members = ref([])
  const loading = ref(false)
  const error   = ref(null)

  async function fetch() {
    loading.value = true
    error.value   = null
    try {
      const res   = await api.getMembers()
      members.value = res.data
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function create(formData) {
    const res = await api.createMember(formData)
    members.value.push(res.data)
    return res.data
  }

  async function update(id, formData) {
    const res = await api.updateMember(id, formData)
    const idx = members.value.findIndex((m) => m._id === id)
    if (idx !== -1) members.value[idx] = res.data
    return res.data
  }

  async function remove(id) {
    await api.deleteMember(id)
    members.value = members.value.filter((m) => m._id !== id)
  }

  return { members, loading, error, fetch, create, update, remove }
})
