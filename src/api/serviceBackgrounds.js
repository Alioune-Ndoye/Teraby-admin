import api from './index.js'

export const getBackgrounds = () =>
  api.get('/api/service-backgrounds')

export const upsertBackground = (serviceType, formData) =>
  api.put(`/api/service-backgrounds/${serviceType}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteBackground = (serviceType) =>
  api.delete(`/api/service-backgrounds/${serviceType}`)
