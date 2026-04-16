<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="font-playfair text-xl font-bold text-white">Agents IA</h1>
      <span class="font-inter text-xs text-champagne/40 uppercase tracking-widest">OpenClaw</span>
    </div>

    <!-- Run agent -->
    <div class="card p-6 space-y-4">
      <h2 class="font-playfair text-sm font-bold text-white">Lancer un agent</h2>
      <form @submit.prevent="runAgent" class="space-y-3">
        <div class="grid sm:grid-cols-2 gap-3">
          <div>
            <label class="label">Agent</label>
            <select v-model="form.agentName" class="input">
              <option value="CustomerSupport">Support client</option>
              <option value="BookingAssistant">Assistant réservation</option>
              <option value="Operations">Opérations</option>
            </select>
          </div>
          <div>
            <label class="label">Tâche</label>
            <input v-model="form.task" class="input" placeholder="Ex: Analyser les réservations du jour" required />
          </div>
        </div>
        <button type="submit" :disabled="running" class="btn-primary text-sm flex items-center gap-2">
          <Bot :size="14" />
          {{ running ? 'Exécution…' : 'Lancer' }}
        </button>
      </form>

      <!-- Live result -->
      <div v-if="lastResult" class="mt-2 p-4 rounded bg-navy-900/60 border border-champagne/10">
        <p class="font-inter text-xs text-champagne/50 mb-2 uppercase tracking-wider">Résultat</p>
        <pre class="font-mono text-xs text-champagne/80 whitespace-pre-wrap">{{ lastResult }}</pre>
      </div>
    </div>

    <!-- Logs table -->
    <div class="card overflow-hidden">
      <div class="px-6 py-4 border-b border-champagne/10 flex items-center justify-between">
        <h2 class="font-playfair text-sm font-bold text-white">Historique</h2>
        <button @click="loadLogs" class="font-inter text-xs text-champagne/40 hover:text-orange-accent transition-colors flex items-center gap-1">
          <RefreshCw :size="12" /> Actualiser
        </button>
      </div>

      <div v-if="loading" class="p-10 text-center font-inter text-xs text-champagne/30">Chargement…</div>

      <table v-else class="w-full">
        <thead>
          <tr class="border-b border-champagne/10">
            <th class="th">Agent</th>
            <th class="th">Tâche</th>
            <th class="th">Statut</th>
            <th class="th">Date</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="log in logs" :key="log._id" class="border-b border-champagne/5 hover:bg-champagne/2 transition-colors">
            <td class="td font-semibold text-orange-accent">{{ log.agentName }}</td>
            <td class="td text-champagne/70 max-w-xs truncate">{{ log.task }}</td>
            <td class="td">
              <span :class="statusClass(log.status)" class="px-2 py-0.5 rounded-full font-inter text-xs">
                {{ log.status }}
              </span>
            </td>
            <td class="td text-champagne/40">{{ formatDate(log.createdAt) }}</td>
          </tr>
          <tr v-if="!logs.length">
            <td colspan="4" class="td text-center text-champagne/30 py-8">Aucun log.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Bot, RefreshCw } from 'lucide-vue-next'
import { runAgent as apiRunAgent, getLogs } from '../api/agents.js'

const form       = ref({ agentName: 'CustomerSupport', task: '' })
const running    = ref(false)
const lastResult = ref(null)
const logs       = ref([])
const loading    = ref(false)

onMounted(() => loadLogs())

async function loadLogs() {
  loading.value = true
  try {
    const res = await getLogs()
    logs.value = res.data?.data || res.data || []
  } catch {
    logs.value = []
  } finally {
    loading.value = false
  }
}

async function runAgent() {
  running.value = true
  lastResult.value = null
  try {
    const res = await apiRunAgent(form.value.agentName, form.value.task)
    lastResult.value = typeof res.data?.result === 'string'
      ? res.data.result
      : JSON.stringify(res.data?.result || res.data, null, 2)
    await loadLogs()
  } catch (e) {
    lastResult.value = 'Erreur: ' + (e.response?.data?.message || e.message)
  } finally {
    running.value = false
  }
}

function statusClass(status) {
  const map = {
    completed: 'bg-green-500/15 text-green-400',
    running:   'bg-blue-500/15 text-blue-400',
    failed:    'bg-red-500/15 text-red-400',
    pending:   'bg-champagne/10 text-champagne/50',
  }
  return map[status] || 'bg-champagne/10 text-champagne/50'
}

function formatDate(d) {
  if (!d) return '-'
  return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}
</script>
