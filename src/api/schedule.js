import api from './index.js'

export const getDay          = (date) => api.get('/api/schedule/day',          { params: { date } })
export const getWeek         = (date) => api.get('/api/schedule/week',         { params: { date } })
export const getMonth        = (date) => api.get('/api/schedule/month',        { params: { date } })
export const getAvailability = (date) => api.get('/api/schedule/availability', { params: { date } })
