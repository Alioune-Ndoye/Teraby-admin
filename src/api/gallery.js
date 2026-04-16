import api from './index.js'

export const getItems   = (params) => api.get('/api/gallery', { params })
export const deleteItem = (id)     => api.delete(`/api/gallery/${id}`)
export const updateItem = (id, data) => api.patch(`/api/gallery/${id}`, data)

export const createItem = (formData) =>
  api.post('/api/gallery', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
