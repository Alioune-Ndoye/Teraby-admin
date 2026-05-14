<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="font-playfair text-xl font-bold text-white">Fonds de Services</h1>
      <p class="font-inter text-xs text-champagne/40 mt-1">
        Gérez les images de fond pour chaque page de service.
      </p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="card p-10 text-center text-champagne/40 font-inter text-sm">
      Chargement…
    </div>

    <!-- Cards -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="svc in services"
        :key="svc.key"
        class="card p-5 space-y-4"
      >
        <!-- Service label -->
        <div>
          <p class="font-playfair text-base font-bold text-white">{{ svc.label }}</p>
          <p class="font-inter text-xs text-orange-accent mt-0.5">{{ svc.key }}</p>
        </div>

        <!-- Current image preview -->
        <div class="relative aspect-video rounded-sm overflow-hidden bg-navy-800">
          <img
            v-if="currentUrl(svc.key)"
            :src="currentUrl(svc.key)"
            :alt="svc.label"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center">
            <span class="font-inter text-xs text-champagne/20">Aucune image</span>
          </div>

          <!-- Delete overlay -->
          <button
            v-if="currentUrl(svc.key)"
            @click="confirmDelete(svc)"
            class="absolute top-2 right-2 w-7 h-7 rounded-sm bg-black/60 hover:bg-red-500/70
                   flex items-center justify-center text-white/60 hover:text-white
                   transition-all duration-200"
            title="Supprimer"
          >
            <Trash2 :size="13" />
          </button>
        </div>

        <!-- Upload -->
        <div>
          <label class="label mb-1">Remplacer l'image</label>
          <input
            type="file"
            accept="image/*"
            @change="(e) => onFileChange(svc.key, e)"
            class="input file:mr-3 file:py-1 file:px-3 file:rounded-sm file:border-0
                   file:text-xs file:bg-orange-accent/10 file:text-orange-accent"
          />
        </div>

        <!-- New image preview -->
        <div v-if="previews[svc.key]" class="relative aspect-video rounded-sm overflow-hidden">
          <img :src="previews[svc.key]" class="w-full h-full object-cover" alt="Aperçu" />
          <div class="absolute inset-0 flex items-center justify-center bg-black/30">
            <span class="font-inter text-xs text-white/70 font-medium">Aperçu</span>
          </div>
        </div>

        <!-- Save button -->
        <button
          v-if="files[svc.key]"
          :disabled="saving[svc.key]"
          @click="upload(svc.key)"
          class="btn-primary w-full text-sm flex items-center justify-center gap-2"
        >
          <Upload :size="14" />
          {{ saving[svc.key] ? 'Enregistrement…' : 'Enregistrer' }}
        </button>

        <!-- Error -->
        <p v-if="errors[svc.key]" class="font-inter text-xs text-red-400">{{ errors[svc.key] }}</p>
      </div>
    </div>

    <!-- Delete confirm modal -->
    <Teleport to="body">
      <div
        v-if="deleteTarget"
        class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        @click.self="deleteTarget = null"
      >
        <div class="card w-full max-w-sm p-6 space-y-4 text-center">
          <p class="font-inter text-sm text-champagne">
            Supprimer le fond de <span class="text-white font-semibold">{{ deleteTarget.label }}</span> ?
          </p>
          <div class="flex gap-3">
            <button @click="deleteTarget = null" class="btn-secondary flex-1 text-sm">Annuler</button>
            <button
              @click="doDelete"
              class="flex-1 text-sm px-4 py-2 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors font-inter"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Trash2, Upload } from 'lucide-vue-next'
import { getBackgrounds, upsertBackground, deleteBackground } from '../api/serviceBackgrounds.js'

const services = [
  { key: 'regular',    label: 'Nettoyage Régulier' },
  { key: 'airbnb',     label: 'Airbnb / Court Séjour' },
  { key: 'commercial', label: 'Commercial' },
]

const loading     = ref(true)
const backgrounds = ref([])     // array of { serviceType, backgroundImage: { url, publicId } }
const files       = reactive({})
const previews    = reactive({})
const saving      = reactive({})
const errors      = reactive({})
const deleteTarget = ref(null)

onMounted(async () => {
  await fetchAll()
})

async function fetchAll() {
  loading.value = true
  try {
    const res = await getBackgrounds()
    backgrounds.value = res.data?.data || []
  } catch {
    // silently ignore — cards will show "no image"
  } finally {
    loading.value = false
  }
}

function currentUrl(key) {
  return backgrounds.value.find((b) => b.serviceType === key)?.backgroundImage?.url || ''
}

function onFileChange(key, e) {
  const file = e.target.files[0]
  files[key] = file || null
  if (file) {
    const reader = new FileReader()
    reader.onload = (ev) => { previews[key] = ev.target.result }
    reader.readAsDataURL(file)
  } else {
    previews[key] = null
  }
}

async function upload(key) {
  const file = files[key]
  if (!file) return
  saving[key] = true
  errors[key] = ''
  try {
    const fd = new FormData()
    fd.append('image', file)
    await upsertBackground(key, fd)
    files[key]   = null
    previews[key] = null
    await fetchAll()
  } catch (e) {
    errors[key] = e.message || 'Erreur lors de l\'enregistrement'
  } finally {
    saving[key] = false
  }
}

function confirmDelete(svc) {
  deleteTarget.value = svc
}

async function doDelete() {
  if (!deleteTarget.value) return
  try {
    await deleteBackground(deleteTarget.value.key)
    await fetchAll()
  } catch {
    // ignore
  } finally {
    deleteTarget.value = null
  }
}
</script>
