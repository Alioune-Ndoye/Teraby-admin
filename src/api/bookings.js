import api from './index.js'

export const getBookings  = (params) => api.get('/api/bookings', { params })
export const getBooking   = (id)     => api.get(`/api/bookings/${id}`)
export const updateStatus = (id, status, note) => api.patch(`/api/bookings/${id}/status`, { status, note })
export const deleteBooking = (id)    => api.delete(`/api/bookings/${id}`)
