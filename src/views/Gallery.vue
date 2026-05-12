<template>
  <div class="space-y-5">

    <!-- Upload card -->
    <div class="card p-6">
      <h2 class="font-playfair text-base font-bold text-white mb-4">Ajouter à la Galerie</h2>
      <form @submit.prevent="handleUpload" class="space-y-4">

        <!-- Row 1: title + category -->
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="field-label">Titre</label>
            <input v-model="form.title" class="input" placeholder="Appartement Quai de Seine" required />
          </div>
          <div>
            <label class="field-label">Catégorie</label>
            <select v-model="form.category" class="input" required>
              <option value="resultats-premium">✨ Résultats Premium</option>
              <option value="equipes-action">👥 Nos Équipes en Action</option>
              <option value="avant-apres">⟺ Avant / Après</option>
            </select>
          </div>
        </div>

        <!-- Row 2: description + service type (optional) -->
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="field-label">Description <span class="text-champagne/30">(optionnel)</span></label>
            <input v-model="form.description" class="input" placeholder="Cuisine entièrement restaurée…" />
          </div>
          <div v-if="form.category === 'avant-apres'">
            <label class="field-label">Type de service</label>
            <select v-model="form.serviceType" class="input">
              <option value="">Tous</option>
              <option value="residential">Résidentiel</option>
              <option value="deep">Profondeur</option>
              <option value="move">Déménagement</option>
              <option value="commercial">Commercial</option>
            </select>
          </div>
        </div>

        <!-- Image inputs: single vs before/after -->
        <div v-if="form.category !== 'avant-apres'">
          <label class="field-label">Image</label>
          <input
            type="file" accept="image/*"
            @change="(e) => form.image = e.target.files[0]"
            class="input file:mr-3 file:py-1 file:px-3 file:rounded-sm file:border-0 file:text-xs file:bg-orange-accent/10 file:text-orange-accent"
            required
          />
        </div>

        <div v-else class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="field-label">Image AVANT</label>
            <input
              type="file" accept="image/*"
              @change="(e) => form.beforeImage = e.target.files[0]"
              class="input file:mr-3 file:py-1 file:px-3 file:rounded-sm file:border-0 file:text-xs file:bg-orange-accent/10 file:text-orange-accent"
              required
            />
          </div>
          <div>
            <label class="field-label">Image APRÈS</label>
            <input
              type="file" accept="image/*"
              @change="(e) => form.afterImage = e.target.files[0]"
              class="input file:mr-3 file:py-1 file:px-3 file:rounded-sm file:border-0 file:text-xs file:bg-orange-accent/10 file:text-orange-accent"
              required
            />
          </div>
        </div>

        <div class="flex justify-end">
          <button type="submit" :disabled="uploading" class="btn-primary flex items-center gap-2">
            <Upload :size="14" />
            {{ uploading ? 'Envoi en cours…' : 'Publier dans la galerie' }}
          </button>
        </div>
        <p v-if="uploadError" class="font-inter text-xs text-red-400">{{ uploadError }}</p>
      </form>
    </div>

    <!-- Category filter tabs -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        @click="activeTab = tab.value"
        class="px-4 py-1.5 rounded-sm font-inter text-xs font-medium transition-all duration-200"
        :class="activeTab === tab.value
          ? 'bg-orange-accent text-white'
          : 'border border-white/10 text-champagne/50 hover:text-champagne hover:border-white/20'"
      >
        {{ tab.label }} <span class="ml-1 opacity-60">({{ countFor(tab.value) }})</span>
      </button>
    </div>

    <!-- Loading / empty states -->
    <div v-if="store.loading" class="card p-12 text-center text-champagne/40 font-inter text-sm">
      Chargement…
    </div>
    <div v-else-if="filteredItems.length === 0" class="card p-12 text-center text-champagne/40 font-inter text-sm">
      Aucun élément dans cette catégorie
    </div>

    <!-- Gallery grid -->
    <div v-else class="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
      <div
        v-for="item in filteredItems"
        :key="item._id"
        class="card overflow-hidden group"
      >
        <!-- Preview image(s) -->
        <div v-if="item.category === 'avant-apres'" class="grid grid-cols-2 h-40">
          <div class="relative overflow-hidden">
            <img :src="item.beforeImage?.url" alt="Avant" class="w-full h-full object-cover" />
            <span class="absolute top-1.5 left-1.5 text-[10px] font-inter font-bold bg-black/60 text-white px-1.5 py-0.5 rounded-sm">AVANT</span>
          </div>
          <div class="relative overflow-hidden border-l border-white/10">
            <img :src="item.afterImage?.url" alt="Après" class="w-full h-full object-cover" />
            <span class="absolute top-1.5 left-1.5 text-[10px] font-inter font-bold bg-orange-accent/80 text-white px-1.5 py-0.5 rounded-sm">APRÈS</span>
          </div>
        </div>
        <div v-else class="relative h-40 overflow-hidden">
          <img :src="item.image?.url" :alt="item.title" class="w-full h-full object-cover" />
          <span class="absolute top-1.5 left-1.5 text-[10px] font-inter font-bold px-1.5 py-0.5 rounded-sm"
            :class="item.category === 'resultats-premium' ? 'bg-orange-accent/80 text-white' : 'bg-navy/80 text-champagne'">
            {{ categoryLabel(item.category) }}
          </span>
        </div>

        <!-- Info row -->
        <div class="p-4 flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="font-inter text-sm font-medium text-white truncate">{{ item.title }}</p>
            <p class="font-inter text-xs text-champagne/40 mt-0.5">
              {{ item.description || serviceLabel(item.serviceType) || '—' }}
            </p>
          </div>
          <div class="flex gap-2 flex-shrink-0">
            <button
              @click="store.toggleFeatured(item._id, !item.featured)"
              :title="item.featured ? 'Retirer de la sélection' : 'Mettre en avant'"
              class="w-7 h-7 rounded-sm border transition-all flex items-center justify-center"
              :class="item.featured
                ? 'border-orange-accent/50 bg-orange-accent/10 text-orange-accent'
                : 'border-white/10 text-champagne/30 hover:text-orange-accent'"
            >
              <Star :size="12" />
            </button>
            <button
              @click="confirmDelete(item._id)"
              class="w-7 h-7 rounded-sm border border-white/10 text-champagne/30 hover:text-red-400 hover:border-red-400/30 transition-all flex items-center justify-center"
            >
              <Trash2 :size="12" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="deleteModal.show"
      title="Supprimer cet élément"
      message="Les images seront supprimées de Cloudinary. Action irréversible."
      confirm-label="Supprimer"
      @confirm="doDelete"
      @cancel="deleteModal.show = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGalleryStore } from '../stores/gallery.js'
import ConfirmModal from '../components/ConfirmModal.vue'
import { Upload, Trash2, Star } from '../components/icons.js'

const store       = useGalleryStore()
const uploading   = ref(false)
const uploadError = ref('')
const deleteModal = ref({ show: false, id: null })
const activeTab   = ref('all')

const tabs = [
  { value: 'all',              label: 'Tout'              },
  { value: 'resultats-premium', label: '✨ Résultats'     },
  { value: 'equipes-action',    label: '👥 Équipes'       },
  { value: 'avant-apres',       label: '⟺ Avant / Après'  },
]

const form = ref({
  title: '', category: 'resultats-premium', description: '',
  serviceType: '', image: null, beforeImage: null, afterImage: null,
})

const filteredItems = computed(() =>
  activeTab.value === 'all'
    ? store.items
    : store.items.filter((i) => i.category === activeTab.value)
)

const countFor = (tab) =>
  tab === 'all'
    ? store.items.length
    : store.items.filter((i) => i.category === tab).length

const categoryLabel = (c) =>
  ({ 'resultats-premium': 'Résultats', 'equipes-action': 'Équipes', 'avant-apres': 'Avant/Après' }[c] || c)

const serviceLabel = (t) =>
  ({ residential: 'Résidentiel', deep: 'Profondeur', move: 'Déménagement', commercial: 'Commercial' }[t] || '')

const handleUpload = async () => {
  uploading.value   = true
  uploadError.value = ''
  try {
    const fd = new FormData()
    fd.append('title',       form.value.title)
    fd.append('category',    form.value.category)
    if (form.value.description) fd.append('description', form.value.description)

    if (form.value.category === 'avant-apres') {
      if (!form.value.beforeImage || !form.value.afterImage) {
        uploadError.value = 'Les deux images (avant et après) sont requises.'
        return
      }
      fd.append('serviceType',  form.value.serviceType)
      fd.append('beforeImage',  form.value.beforeImage)
      fd.append('afterImage',   form.value.afterImage)
    } else {
      if (!form.value.image) {
        uploadError.value = 'Une image est requise.'
        return
      }
      fd.append('image', form.value.image)
    }

    await store.upload(fd)
    form.value = {
      title: '', category: 'resultats-premium', description: '',
      serviceType: '', image: null, beforeImage: null, afterImage: null,
    }
  } catch (e) {
    uploadError.value = e.message
  } finally {
    uploading.value = false
  }
}

const confirmDelete = (id) => { deleteModal.value = { show: true, id } }
const doDelete = async () => {
  await store.remove(deleteModal.value.id)
  deleteModal.value.show = false
}

onMounted(() => store.fetch())
</script>

<style scoped>
.field-label {
  @apply font-inter text-xs text-champagne/50 uppercase tracking-wider block mb-1.5;
}
</style>
