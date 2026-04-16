import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as api from '../api/gallery.js'

export const useGalleryStore = defineStore('gallery', () => {
  const items   = ref([])
  const loading = ref(false)
  const error   = ref(null)

  async function fetch(params = {}) {
    loading.value = true
    error.value   = null
    try {
      const res  = await api.getItems(params)
      items.value = res.data
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function upload(formData) {
    const res = await api.createItem(formData)
    items.value.unshift(res.data)
    return res.data
  }

  async function remove(id) {
    await api.deleteItem(id)
    items.value = items.value.filter((i) => i._id !== id)
  }

  async function toggleFeatured(id, featured) {
    await api.updateItem(id, { featured })
    const idx = items.value.findIndex((i) => i._id === id)
    if (idx !== -1) items.value[idx].featured = featured
  }

  return { items, loading, error, fetch, upload, remove, toggleFeatured }
})
