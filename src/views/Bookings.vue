<template>
  <div class="space-y-5">
    <!-- Filters bar -->
    <div class="card p-4 flex flex-wrap gap-3 items-center">
      <div class="flex gap-2">
        <button
          v-for="f in filters"
          :key="f.value"
          @click="setFilter(f.value)"
          class="px-3 py-1.5 rounded-sm font-inter text-xs font-semibold border transition-all"
          :class="activeFilter === f.value
            ? 'border-orange-accent/50 bg-orange-accent/10 text-orange-accent'
            : 'border-white/10 text-champagne/50 hover:border-white/25 hover:text-champagne'"
        >
          {{ f.label }}
          <span v-if="f.count" class="ml-1 opacity-70">({{ f.count }})</span>
        </button>
      </div>
      <div class="ml-auto flex gap-2">
        <input
          v-model="search"
          placeholder="Rechercher..."
          class="input w-48 text-xs py-1.5"
        />
        <button @click="store.fetch()" class="btn-ghost py-1.5 px-3 text-xs">
          Actualiser
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="card overflow-hidden">
      <div v-if="store.loading" class="p-12 text-center text-champagne/40 font-inter text-sm">
        Chargement des réservations...
      </div>
      <div v-else-if="filtered.length === 0" class="p-12 text-center text-champagne/40 font-inter text-sm">
        Aucune réservation correspondante
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-navy/60 border-b border-white/5">
            <tr>
              <th class="th">Client</th>
              <th class="th hidden lg:table-cell">Contact</th>
              <th class="th">Service</th>
              <th class="th">Date / Heure</th>
              <th class="th">Statut</th>
              <th class="th">Prix</th>
              <th class="th">Actions</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="b in filtered" :key="b._id">
            <tr
              class="border-t border-white/5 hover:bg-white/2 transition-colors cursor-pointer"
              @click="toggleExpand(b._id)"
            >
              <td class="td">
                <p class="font-medium text-white">{{ b.name }}</p>
                <p class="text-xs text-champagne/40">{{ b.address?.slice(0, 30) }}</p>
              </td>
              <td class="td hidden lg:table-cell">
                <p class="text-xs">{{ b.email }}</p>
                <p class="text-xs text-champagne/50">{{ b.phone }}</p>
              </td>
              <td class="td">
                <p>{{ serviceLabel(b.serviceType) }}</p>
                <p v-if="b.notes" class="text-xs text-orange-accent/70 mt-0.5 italic truncate max-w-[140px]" :title="b.notes">
                  📝 {{ b.notes }}
                </p>
              </td>
              <td class="td text-xs">
                <p>{{ new Date(b.date).toLocaleDateString('fr-FR') }}</p>
                <p class="text-champagne/50">{{ b.time }}</p>
              </td>
              <td class="td"><StatusBadge :status="b.status" /></td>
              <td class="td font-medium">{{ b.estimatedPrice ? `${b.estimatedPrice} €` : '—' }}</td>
              <td class="td">
                <div class="flex items-center gap-2" @click.stop>
                  <button
                    v-if="b.status === 'pending'"
                    @click="patchStatus(b._id, 'accepted')"
                    title="Accepter"
                    class="w-7 h-7 rounded-sm bg-green-400/10 border border-green-400/20 text-green-400 hover:bg-green-400/20 transition-all flex items-center justify-center"
                  >
                    <CheckCircle :size="13" />
                  </button>
                  <button
                    v-if="b.status === 'pending'"
                    @click="patchStatus(b._id, 'declined')"
                    title="Refuser"
                    class="w-7 h-7 rounded-sm bg-red-400/10 border border-red-400/20 text-red-400 hover:bg-red-400/20 transition-all flex items-center justify-center"
                  >
                    <XCircle :size="13" />
                  </button>
                  <button
                    v-if="b.status === 'accepted'"
                    @click="patchStatus(b._id, 'completed')"
                    title="Marquer terminé"
                    class="w-7 h-7 rounded-sm bg-blue-400/10 border border-blue-400/20 text-blue-400 hover:bg-blue-400/20 transition-all flex items-center justify-center"
                  >
                    <CheckCircle :size="13" />
                  </button>
                  <button
                    @click="confirmDelete(b._id)"
                    title="Supprimer"
                    class="w-7 h-7 rounded-sm bg-white/5 border border-white/10 text-champagne/40 hover:text-red-400 hover:border-red-400/30 transition-all flex items-center justify-center"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
            <!-- Expanded detail row — notes + frequency -->
            <tr v-if="expanded === b._id" class="bg-navy/40">
              <td colspan="7" class="px-4 py-3 border-t border-white/5">
                <div class="flex flex-wrap gap-6 font-inter text-xs text-champagne/60">
                  <div v-if="b.notes">
                    <span class="text-champagne/30 uppercase tracking-wider font-semibold block mb-1">Instructions client</span>
                    <span class="text-champagne/80">{{ b.notes }}</span>
                  </div>
                  <div v-else>
                    <span class="text-champagne/30 italic">Aucune instruction particulière</span>
                  </div>
                  <div v-if="b.frequency && b.frequency !== 'once'">
                    <span class="text-champagne/30 uppercase tracking-wider font-semibold block mb-1">Fréquence</span>
                    <span class="text-champagne/80">{{ { weekly: 'Hebdomadaire', biweekly: 'Bimensuel', monthly: 'Mensuel' }[b.frequency] }}</span>
                  </div>
                  <div v-if="b.notificationSent !== undefined">
                    <span class="text-champagne/30 uppercase tracking-wider font-semibold block mb-1">WhatsApp</span>
                    <span :class="b.notificationSent ? 'text-green-400' : 'text-champagne/40'">
                      {{ b.notificationSent ? '✓ Envoyé' : 'Non envoyé' }}
                    </span>
                  </div>
                </div>
              </td>
            </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Notes modal -->
    <div v-if="noteModal.show" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="noteModal.show = false" />
      <div class="relative card p-6 w-full max-w-sm space-y-4">
        <h3 class="font-playfair text-lg font-bold text-white">Ajouter une note</h3>
        <textarea v-model="noteModal.note" rows="3" class="input resize-none" placeholder="Note optionnelle..." />
        <div class="flex gap-3 justify-end">
          <button class="btn-ghost" @click="noteModal.show = false">Annuler</button>
          <button class="btn-primary" @click="executeAction">Confirmer</button>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="deleteModal.show"
      title="Supprimer la réservation"
      message="Cette action est irréversible. Confirmer la suppression ?"
      confirm-label="Supprimer"
      @confirm="doDelete"
      @cancel="deleteModal.show = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBookingsStore } from '../stores/bookings.js'
import StatusBadge  from '../components/StatusBadge.vue'
import ConfirmModal from '../components/ConfirmModal.vue'
import { CheckCircle, XCircle, Trash2 } from '../components/icons.js'

const store       = useBookingsStore()
const search      = ref('')
const activeFilter = ref('')
const expanded    = ref(null)

const noteModal = ref({ show: false, id: null, newStatus: null, note: '' })
const deleteModal = ref({ show: false, id: null })

const toggleExpand = (id) => {
  expanded.value = expanded.value === id ? null : id
}

const serviceLabel = (t) => ({
  residential: 'Résidentiel', deep: 'Profondeur', move: 'Déménagement', commercial: 'Commercial',
}[t] || t)

const filters = computed(() => [
  { value: '',          label: 'Tous',        count: store.total },
  { value: 'pending',   label: 'En attente',  count: store.items.filter((b) => b.status === 'pending').length },
  { value: 'accepted',  label: 'Acceptés',    count: null },
  { value: 'completed', label: 'Terminés',    count: null },
  { value: 'declined',  label: 'Refusés',     count: null },
])

const filtered = computed(() => {
  let list = store.items
  if (activeFilter.value) {
    list = list.filter((b) => b.status === activeFilter.value)
  }
  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    list = list.filter((b) =>
      b.name?.toLowerCase().includes(q) ||
      b.email?.toLowerCase().includes(q) ||
      b.address?.toLowerCase().includes(q)
    )
  }
  return list
})

const setFilter = (val) => {
  activeFilter.value = val
  store.status = val
  store.fetch()
}

const patchStatus = (id, status) => {
  noteModal.value = { show: true, id, newStatus: status, note: '' }
}

const executeAction = async () => {
  await store.patchStatus(noteModal.value.id, noteModal.value.newStatus, noteModal.value.note)
  noteModal.value.show = false
}

const confirmDelete = (id) => {
  deleteModal.value = { show: true, id }
}

const doDelete = async () => {
  await store.remove(deleteModal.value.id)
  deleteModal.value.show = false
}

onMounted(() => store.fetch())
</script>

<style scoped>
.th { @apply px-4 py-3 text-left font-inter text-xs text-champagne/40 uppercase tracking-wider font-semibold; }
.td { @apply px-4 py-3 font-inter text-sm text-champagne/80; }
</style>
