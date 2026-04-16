<template>
  <div class="space-y-6">
    <!-- Stats grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard
        label="Réservations Totales"
        :value="stats.total"
        change="+12 %"
        :icon="Calendar"
        color="blue"
      />
      <StatCard
        label="En Attente"
        :value="stats.pending"
        :icon="Clock"
        color="yellow"
      />
      <StatCard
        label="Acceptées ce mois"
        :value="stats.accepted"
        change="+8 %"
        :icon="CheckCircle"
        color="green"
      />
      <StatCard
        label="Chiffre Estimé"
        :value="`${stats.revenue} €`"
        change="+15 %"
        :icon="DollarSign"
        color="orange"
      />
    </div>

    <!-- Recent bookings + quick actions -->
    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Recent bookings table -->
      <div class="lg:col-span-2 card p-0 overflow-hidden">
        <div class="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <h2 class="font-playfair text-base font-bold text-white">Réservations Récentes</h2>
          <router-link to="/bookings" class="text-xs text-orange-accent hover:underline font-inter">
            Voir tout
          </router-link>
        </div>
        <div v-if="bookingsStore.loading" class="p-8 text-center text-champagne/40 font-inter text-sm">
          Chargement...
        </div>
        <div v-else-if="bookingsStore.items.length === 0" class="p-8 text-center text-champagne/40 font-inter text-sm">
          Aucune réservation
        </div>
        <table v-else class="w-full">
          <thead class="bg-navy/40">
            <tr>
              <th class="th">Client</th>
              <th class="th hidden md:table-cell">Service</th>
              <th class="th">Date</th>
              <th class="th">Statut</th>
              <th class="th">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="b in bookingsStore.items.slice(0, 5)"
              :key="b._id"
              class="border-t border-white/5 hover:bg-white/2 transition-colors"
            >
              <td class="td font-medium text-white">{{ b.name }}</td>
              <td class="td hidden md:table-cell text-champagne/60">{{ serviceLabel(b.serviceType) }}</td>
              <td class="td text-champagne/60 text-xs">
                {{ new Date(b.date).toLocaleDateString('fr-FR') }}
              </td>
              <td class="td"><StatusBadge :status="b.status" /></td>
              <td class="td">
                <div class="flex gap-2">
                  <button
                    v-if="b.status === 'pending'"
                    @click="accept(b._id)"
                    class="text-green-400 hover:text-green-300 transition-colors text-xs font-inter"
                  >
                    Accepter
                  </button>
                  <button
                    v-if="b.status === 'pending'"
                    @click="decline(b._id)"
                    class="text-red-400 hover:text-red-300 transition-colors text-xs font-inter"
                  >
                    Refuser
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Quick actions -->
      <div class="card p-5 space-y-4">
        <h2 class="font-playfair text-base font-bold text-white">Actions Rapides</h2>
        <div class="space-y-2">
          <button
            v-for="action in quickActions"
            :key="action.label"
            @click="action.fn()"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm border border-white/5
                   hover:border-orange-accent/30 hover:bg-orange-accent/5 transition-all duration-200 group"
          >
            <component :is="action.icon" :size="15" class="text-orange-accent" />
            <span class="font-inter text-sm text-champagne/70 group-hover:text-champagne">
              {{ action.label }}
            </span>
          </button>
        </div>

        <!-- Live indicator -->
        <div class="pt-4 border-t border-white/5">
          <p class="font-inter text-xs text-champagne/30 mb-2">Activité en direct</p>
          <div class="space-y-2 max-h-40 overflow-y-auto">
            <div
              v-for="event in recentEvents.slice(0, 8)"
              :key="event.id"
              class="flex items-start gap-2"
            >
              <span class="w-1 h-1 rounded-full bg-orange-accent mt-1.5 flex-shrink-0" />
              <p class="font-inter text-xs text-champagne/50">{{ event.msg }}</p>
            </div>
            <p v-if="recentEvents.length === 0" class="font-inter text-xs text-champagne/30">
              En attente d'activité...
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingsStore } from '../stores/bookings.js'
import StatCard    from '../components/StatCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { Calendar, Clock, CheckCircle, DollarSign, RefreshCw, Plus, Bot } from '../components/icons.js'

const router        = useRouter()
const bookingsStore = useBookingsStore()
const recentEvents  = ref([])

const stats = computed(() => {
  const items = bookingsStore.items
  return {
    total:    bookingsStore.total,
    pending:  items.filter((b) => b.status === 'pending').length,
    accepted: items.filter((b) => b.status === 'accepted').length,
    revenue:  items
      .filter((b) => b.status !== 'declined')
      .reduce((s, b) => s + (b.estimatedPrice || 0), 0),
  }
})

const serviceLabel = (t) => ({ residential: 'Résidentiel', deep: 'Profondeur', move: 'Déménagement', commercial: 'Commercial' }[t] || t)

const quickActions = [
  { label: 'Voir le planning',        icon: Calendar,   fn: () => router.push('/schedule') },
  { label: 'Actualiser les données',  icon: RefreshCw,  fn: () => bookingsStore.fetch() },
  { label: 'Ajouter membre équipe',   icon: Plus,       fn: () => router.push('/team') },
  { label: 'Lancer agent IA',         icon: Bot,        fn: () => router.push('/agents') },
]

const pushEvent = (msg) => {
  recentEvents.value.unshift({ id: Date.now(), msg })
  if (recentEvents.value.length > 20) recentEvents.value.pop()
}

// Listen for store changes
const originalApply = bookingsStore.applyLiveEvent.bind(bookingsStore)
bookingsStore.applyLiveEvent = (event) => {
  originalApply(event)
  if (event.type === 'new_booking')      pushEvent(`Nouvelle réservation : ${event.payload?.name}`)
  if (event.type === 'booking_updated')  pushEvent('Réservation mise à jour')
  if (event.type === 'whatsapp_message') pushEvent(`WhatsApp : ${event.payload?.message?.slice(0, 40)}`)
}

const accept  = (id) => bookingsStore.patchStatus(id, 'accepted')
const decline = (id) => bookingsStore.patchStatus(id, 'declined')

onMounted(() => bookingsStore.fetch())
</script>

<style scoped>
.th { @apply px-4 py-3 text-left font-inter text-xs text-champagne/40 uppercase tracking-wider font-semibold; }
.td { @apply px-4 py-3 font-inter text-sm text-champagne/80; }
</style>
