import api from './index.js'

export const runAgent = (agentName, task, opts = {}) =>
  api.post('/api/agents/run', { agentName, task, ...opts })

export const getLogs = (params) => api.get('/api/agents/logs', { params })
export const getLog  = (id)     => api.get(`/api/agents/logs/${id}`)
