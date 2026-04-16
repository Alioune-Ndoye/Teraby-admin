import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as api from '../api/bookings.js'

export const useBookingsStore = defineStore('bookings', () => {
  const items  = ref([])
  const total  = ref(0)
  const page   = ref(1)
  const limit  = ref(20)
  const status = ref('')
  const loading = ref(false)
  const error   = ref(null)

  const pending   = computed(() => items.value.filter((b) => b.status === 'pending'))
  const accepted  = computed(() => items.value.filter((b) => b.status === 'accepted'))

  async function fetch(params = {}) {
    loading.value = true
    error.value   = null
    try {
      const res = await api.getBookings({ page: page.value, limit: limit.value, status: status.value, ...params })
      items.value = res.data
      total.value = res.meta?.total ?? res.data.length
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function patchStatus(id, newStatus, note = '') {
    await api.updateStatus(id, newStatus, note)
    const idx = items.value.findIndex((b) => b._id === id)
    if (idx !== -1) items.value[idx].status = newStatus
  }

  async function remove(id) {
    await api.deleteBooking(id)
    items.value = items.value.filter((b) => b._id !== id)
    total.value--
  }

  // WebSocket live push
  function applyLiveEvent(event) {
    if (event.type === 'new_booking') {
      items.value.unshift(event.payload)
      total.value++
    }
    if (event.type === 'booking_updated') {
      const idx = items.value.findIndex((b) => b._id === (event.payload._id || event.payload.id))
      if (idx !== -1) {
        items.value[idx] = { ...items.value[idx], ...event.payload }
      }
    }
    if (event.type === 'booking_deleted') {
      items.value = items.value.filter((b) => b._id !== event.payload.id)
      total.value--
    }
  }

  return { items, total, page, limit, status, loading, error, pending, accepted, fetch, patchStatus, remove, applyLiveEvent }
})
