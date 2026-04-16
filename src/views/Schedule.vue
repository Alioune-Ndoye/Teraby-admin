<template>
  <div class="space-y-5">
    <!-- View switcher + date nav -->
    <div class="card p-4 flex flex-wrap gap-3 items-center">
      <div class="flex gap-2">
        <button
          v-for="v in views"
          :key="v.key"
          @click="activeView = v.key; loadData()"
          class="px-3 py-1.5 rounded-sm font-inter text-xs font-semibold border transition-all"
          :class="activeView === v.key
            ? 'border-orange-accent/50 bg-orange-accent/10 text-orange-accent'
            : 'border-white/10 text-champagne/50 hover:text-champagne'"
        >
          {{ v.label }}
        </button>
      </div>

      <div class="flex items-center gap-2 ml-auto">
        <button @click="prev" class="btn-ghost p-1.5"><ChevronLeft :size="16" /></button>
        <span class="font-inter text-sm text-white min-w-[160px] text-center">{{ dateLabel }}</span>
        <button @click="next" class="btn-ghost p-1.5"><ChevronRight :size="16" /></button>
        <button @click="goToday" class="btn-ghost py-1.5 px-3 text-xs">Aujourd'hui</button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="card p-12 text-center text-champagne/40 font-inter text-sm">
      Chargement du planning...
    </div>

    <!-- Day view -->
    <template v-else-if="activeView === 'day'">
      <div class="grid lg:grid-cols-3 gap-5">
        <!-- Time slots -->
        <div class="lg:col-span-2 card overflow-hidden">
          <div class="px-5 py-4 border-b border-white/5">
            <h3 class="font-playfair text-base font-bold text-white">
              Créneaux — {{ dateLabel }}
            </h3>
          </div>
          <div class="divide-y divide-white/5">
            <div
              v-for="slot in allSlots"
              :key="slot"
              class="flex items-center gap-4 px-5 py-3"
            >
              <span class="font-inter text-sm text-champagne/50 w-16 flex-shrink-0">{{ slot }}</span>
              <div v-if="slotBooking(slot)" class="flex-1">
                <div class="bg-orange-accent/10 border border-orange-accent/20 rounded-sm px-3 py-2">
                  <p class="font-inter text-sm font-medium text-white">
                    {{ slotBooking(slot).name }}
                  </p>
                  <p class="font-inter text-xs text-champagne/50">
                    {{ serviceLabel(slotBooking(slot).serviceType) }} · {{ slotBooking(slot).address?.slice(0, 40) }}
                  </p>
                </div>
              </div>
              <div v-else class="flex-1 h-9 border border-dashed border-white/8 rounded-sm flex items-center justify-center">
                <span class="font-inter text-xs text-champagne/20">Disponible</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Free slots panel -->
        <div class="card p-5">
          <h3 class="font-playfair text-base font-bold text-white mb-4">Créneaux libres</h3>
          <div class="space-y-2">
            <div
              v-for="slot in freeSlots"
              :key="slot"
              class="flex items-center gap-2 px-3 py-2 bg-green-400/5 border border-green-400/15 rounded-sm"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span class="font-inter text-sm text-green-400">{{ slot }}</span>
            </div>
            <p v-if="freeSlots.length === 0" class="font-inter text-xs text-champagne/30">
              Journée complète
            </p>
          </div>
        </div>
      </div>
    </template>

    <!-- Week / Month view: grouped by day -->
    <template v-else>
      <div class="space-y-4">
        <div
          v-for="(bookings, day) in byDay"
          :key="day"
          class="card overflow-hidden"
        >
          <div class="px-5 py-3 border-b border-white/5 flex items-center justify-between">
            <span class="font-inter text-sm font-semibold text-white">{{ formatDay(day) }}</span>
            <span class="font-inter text-xs text-champagne/40">{{ bookings.length }} réservation(s)</span>
          </div>
          <div class="divide-y divide-white/5">
            <div
              v-for="b in bookings"
              :key="b._id"
              class="flex items-center gap-4 px-5 py-3"
            >
              <span class="font-inter text-sm text-champagne/50 w-16 flex-shrink-0">{{ b.time }}</span>
              <div>
                <p class="font-inter text-sm font-medium text-white">{{ b.name }}</p>
                <p class="font-inter text-xs text-champagne/40">{{ serviceLabel(b.serviceType) }}</p>
              </div>
              <div class="ml-auto"><StatusBadge :status="b.status" /></div>
            </div>
          </div>
        </div>
        <div v-if="Object.keys(byDay).length === 0" class="card p-10 text-center text-champagne/40 font-inter text-sm">
          Aucune réservation sur cette période
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getDay, getWeek, getMonth } from '../api/schedule.js'
import StatusBadge from '../components/StatusBadge.vue'
import { ChevronLeft, ChevronRight } from '../components/icons.js'

const activeView  = ref('day')
const currentDate = ref(new Date())
const data        = ref(null)
const loading     = ref(false)

const views = [
  { key: 'day',   label: 'Jour' },
  { key: 'week',  label: 'Semaine' },
  { key: 'month', label: 'Mois' },
]

const dateIso  = computed(() => currentDate.value.toISOString().split('T')[0])

const dateLabel = computed(() => {
  const d = currentDate.value
  if (activeView.value === 'day')
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' })
  if (activeView.value === 'week')
    return `Semaine du ${d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long' })}`
  return d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
})

const allSlots  = computed(() => data.value?.allSlots  || [])
const freeSlots = computed(() => data.value?.freeSlots || [])
const bookings  = computed(() => data.value?.bookings  || [])
const byDay     = computed(() => data.value?.byDay     || {})

const slotBooking = (slot) => bookings.value.find((b) => b.time === slot)
const serviceLabel = (t) => ({ residential: 'Résidentiel', deep: 'Profondeur', move: 'Déménagement', commercial: 'Commercial' }[t] || t)
const formatDay = (iso) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' })

const loadData = async () => {
  loading.value = true
  try {
    const fn = { day: getDay, week: getWeek, month: getMonth }[activeView.value]
    const res = await fn(dateIso.value)
    data.value = res.data
  } catch {} finally {
    loading.value = false
  }
}

const prev = () => {
  const d = new Date(currentDate.value)
  if (activeView.value === 'day')   d.setDate(d.getDate() - 1)
  if (activeView.value === 'week')  d.setDate(d.getDate() - 7)
  if (activeView.value === 'month') d.setMonth(d.getMonth() - 1)
  currentDate.value = d
  loadData()
}

const next = () => {
  const d = new Date(currentDate.value)
  if (activeView.value === 'day')   d.setDate(d.getDate() + 1)
  if (activeView.value === 'week')  d.setDate(d.getDate() + 7)
  if (activeView.value === 'month') d.setMonth(d.getMonth() + 1)
  currentDate.value = d
  loadData()
}

const goToday = () => { currentDate.value = new Date(); loadData() }

onMounted(loadData)
</script>
