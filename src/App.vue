<template>
  <div class="flex h-screen overflow-hidden bg-navy-deeper">
    <Sidebar :collapsed="collapsed" @toggle="collapsed = !collapsed" />

    <div
      class="flex-1 flex flex-col overflow-hidden transition-all duration-300"
      :class="collapsed ? 'ml-16' : 'ml-56'"
    >
      <TopBar :title="pageTitle" :connected="wsConnected" />

      <main class="flex-1 overflow-y-auto p-6">
        <router-view />
      </main>
    </div>

    <!-- Live event toast -->
    <Transition name="toast">
      <div
        v-if="toast"
        class="fixed bottom-6 right-6 z-50 bg-navy-light border border-orange-accent/30 rounded-sm px-4 py-3 shadow-luxury max-w-xs"
      >
        <p class="text-sm font-inter text-champagne">{{ toast }}</p>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import TopBar  from './components/TopBar.vue'
import { useWebSocket } from './composables/useWebSocket.js'
import { useBookingsStore } from './stores/bookings.js'

const collapsed = ref(false)
const route     = useRoute()
const bookings  = useBookingsStore()
const toast     = ref(null)
let toastTimer  = null

const pageTitle = computed(() => route.meta?.title || 'Admin')

const showToast = (msg) => {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = null }, 4000)
}

const { connected: wsConnected } = useWebSocket((event) => {
  bookings.applyLiveEvent(event)

  if (event.type === 'new_booking') {
    showToast(`Nouvelle réservation : ${event.payload?.name}`)
  }
  if (event.type === 'booking_updated') {
    const { status, source } = event.payload || {}
    if (source === 'whatsapp') {
      showToast(status === 'accepted'
        ? '✅ Réservation acceptée via WhatsApp'
        : '❌ Réservation refusée via WhatsApp'
      )
    } else {
      showToast('Réservation mise à jour')
    }
  }
  if (event.type === 'whatsapp_message') {
    showToast(`WhatsApp : ${event.payload?.message?.slice(0, 60)}`)
  }
})
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from,
.toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>
