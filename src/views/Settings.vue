<template>
  <div class="space-y-6">
    <h1 class="font-playfair text-xl font-bold text-white">Paramètres</h1>

    <!-- API status -->
    <div class="card p-6 space-y-4">
      <h2 class="font-playfair text-sm font-bold text-white">État du système</h2>
      <div class="grid sm:grid-cols-3 gap-4">
        <div v-for="svc in services" :key="svc.label" class="p-4 rounded-lg bg-navy-900/60 border border-champagne/10 flex items-center gap-3">
          <span :class="svc.ok ? 'bg-green-400' : 'bg-red-400'" class="w-2 h-2 rounded-full flex-shrink-0"></span>
          <div>
            <p class="font-inter text-xs text-white font-medium">{{ svc.label }}</p>
            <p class="font-inter text-xs text-champagne/40">{{ svc.ok ? 'Connecté' : 'Déconnecté' }}</p>
          </div>
        </div>
      </div>
      <button @click="checkHealth" :disabled="checking" class="btn-secondary text-xs flex items-center gap-2">
        <RefreshCw :size="12" :class="{ 'animate-spin': checking }" />
        Vérifier la connexion
      </button>
    </div>

    <!-- Info -->
    <div class="card p-6 space-y-3">
      <h2 class="font-playfair text-sm font-bold text-white">Informations</h2>
      <div class="space-y-2 font-inter text-xs">
        <div class="flex justify-between border-b border-champagne/10 pb-2">
          <span class="text-champagne/50">API URL</span>
          <span class="text-champagne">{{ apiUrl }}</span>
        </div>
        <div class="flex justify-between border-b border-champagne/10 pb-2">
          <span class="text-champagne/50">Version</span>
          <span class="text-champagne">1.0.0</span>
        </div>
        <div class="flex justify-between">
          <span class="text-champagne/50">Plateforme</span>
          <span class="text-champagne">Teraby Luxury SaaS</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import api from '../api/index.js'

const apiUrl  = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const checking = ref(false)

const services = ref([
  { label: 'Backend API', ok: false },
  { label: 'MongoDB',     ok: false },
  { label: 'WebSocket',   ok: false },
])

onMounted(() => checkHealth())

async function checkHealth() {
  checking.value = true
  try {
    const data = await api.get('/health')
    services.value[0].ok = data.status === 'ok'
    services.value[1].ok = data.mongodb === 'connected'
  } catch {
    services.value[0].ok = false
    services.value[1].ok = false
  } finally {
    checking.value = false
  }
  // WebSocket: try opening a connection to confirm it's live
  try {
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:5000'
    const ws = new WebSocket(wsUrl)
    ws.onopen  = () => { services.value[2].ok = true;  ws.close() }
    ws.onerror = () => { services.value[2].ok = false }
  } catch {
    services.value[2].ok = false
  }
}
</script>
