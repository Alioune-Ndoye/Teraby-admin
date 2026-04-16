import api from './index.js'

export const getMembers   = ()        => api.get('/api/team')
export const getMember    = (id)      => api.get(`/api/team/${id}`)
export const deleteMember = (id)      => api.delete(`/api/team/${id}`)

export const createMember = (formData) =>
  api.post('/api/team', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

export const updateMember = (id, formData) =>
  api.put(`/api/team/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
